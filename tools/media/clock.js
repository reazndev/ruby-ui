// Runs in the page before any script. Replaces every clock the components read, so the recorder
// can move time by hand: timers, frame callbacks, Date, performance.now, and CSS and Web
// Animations. `rubyClock.step(ms)` moves all of them together. It then waits for the browser to draw
// a frame, unless `draw` is false because a screenshot follows and draws one itself.
(() => {
  const native = {
    raf: window.requestAnimationFrame.bind(window),
    Date: window.Date,
    pause: Animation.prototype.pause,
    play: Animation.prototype.play,
    reverse: Animation.prototype.reverse,
    currentTime: Object.getOwnPropertyDescriptor(Animation.prototype, 'currentTime'),
    startTime: Object.getOwnPropertyDescriptor(Animation.prototype, 'startTime'),
    playState: Object.getOwnPropertyDescriptor(Animation.prototype, 'playState').get,
  };
  const epoch = new native.Date(2026, 11, 14, 9, 30).getTime();
  let now = 0;
  let ids = 1;
  const timers = new Map();
  let frames = new Map();
  /** Animations this clock drives, with the moment it last moved each one. */
  const driven = new WeakMap();
  /** Times the page set on animations this clock does not drive yet. */
  const given = new WeakMap();
  /** Animations the page paused itself. */
  const held = new WeakSet();

  const addTimer = (fn, delay, args, every) => {
    const id = ids++;
    timers.set(id, { at: now + Math.max(0, Number(delay) || 0), fn, args, every });
    return id;
  };
  const dropTimer = (id) => void timers.delete(id);
  window.setTimeout = (fn, delay, ...args) => addTimer(fn, delay, args, null);
  window.setInterval = (fn, delay, ...args) =>
    addTimer(fn, delay, args, Math.max(1, Number(delay) || 1));
  window.clearTimeout = dropTimer;
  window.clearInterval = dropTimer;
  window.requestIdleCallback = (fn) =>
    addTimer(() => fn({ didTimeout: false, timeRemaining: () => 8 }), 1, [], null);
  window.cancelIdleCallback = dropTimer;
  window.requestAnimationFrame = (fn) => {
    const id = ids++;
    frames.set(id, fn);
    return id;
  };
  window.cancelAnimationFrame = (id) => void frames.delete(id);
  performance.now = () => now;
  window.Date = class extends native.Date {
    constructor(...args) {
      super(...(args.length > 0 ? args : [epoch + now]));
    }
    static now() {
      return epoch + now;
    }
  };

  Animation.prototype.pause = function pause() {
    held.add(this);
    native.pause.call(this);
  };
  Animation.prototype.play = function play() {
    held.delete(this);
    native.play.call(this);
  };
  Animation.prototype.reverse = function reverse() {
    native.reverse.call(this);
    given.set(this, native.currentTime.get.call(this));
    driven.delete(this);
  };
  Object.defineProperty(Animation.prototype, 'currentTime', {
    configurable: true,
    get: native.currentTime.get,
    set(time) {
      native.currentTime.set.call(this, time);
      given.set(this, time);
      driven.delete(this);
    },
  });
  // The page counts start times from performance.now(), which this clock replaced. The browser would
  // read them on its own timeline, where they are long past.
  Object.defineProperty(Animation.prototype, 'startTime', {
    configurable: true,
    get() {
      return driven.has(this)
        ? now - this.currentTime / this.playbackRate
        : native.startTime.get.call(this);
    },
    set(start) {
      this.currentTime = (now - start) * this.playbackRate;
    },
  });
  Object.defineProperty(Animation.prototype, 'playState', {
    configurable: true,
    get() {
      const state = native.playState.call(this);
      return state === 'paused' && driven.has(this) && !held.has(this) ? 'running' : state;
    },
  });

  function driveAnimations() {
    for (const animation of document.getAnimations()) {
      if (held.has(animation) || animation.timeline !== document.timeline) {
        continue;
      }
      if (native.playState.call(animation) === 'finished') {
        continue;
      }
      const last = driven.get(animation);
      native.pause.call(animation);
      const time =
        last === undefined
          ? (given.get(animation) ?? 0)
          : animation.currentTime + (now - last) * animation.playbackRate;
      const backwards = animation.playbackRate < 0;
      if (backwards ? time <= 0 : time >= animation.effect.getComputedTiming().endTime) {
        driven.delete(animation);
        animation.finish();
      } else {
        native.currentTime.set.call(animation, time);
        driven.set(animation, now);
      }
    }
  }

  async function runTimers(until) {
    for (let guard = 0; guard < 5000; guard++) {
      const due = [...timers].filter(([, t]) => t.at <= until).sort((a, b) => a[1].at - b[1].at)[0];
      if (!due) {
        return;
      }
      const [id, timer] = due;
      now = Math.max(now, timer.at);
      if (timer.every === null) {
        timers.delete(id);
      } else {
        timer.at = now + timer.every;
      }
      timer.fn(...timer.args);
      await null;
    }
  }

  window.rubyClock = {
    async step(ms, draw = true) {
      const target = now + ms;
      await runTimers(target);
      now = target;
      const callbacks = [...frames.values()];
      frames = new Map();
      for (const callback of callbacks) {
        callback(now);
        await null;
      }
      await runTimers(now);
      driveAnimations();
      if (draw) {
        await new Promise((resolve) => native.raf(resolve));
      }
    },
  };
})();
