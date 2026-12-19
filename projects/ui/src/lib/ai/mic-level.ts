/** Speech sits roughly between these frequencies; bands outside it would only show hum and hiss. */
const SPEECH_LOW_HZ = 90;
const SPEECH_HIGH_HZ = 3800;
/** Below this the room counts as silent, so a quiet room does not jitter the bars. */
const FLOOR = 0.06;
/** Levels rise fast and fall slowly per frame, the way a VU meter reads. */
const ATTACK = 0.6;
const RELEASE = 0.18;

/**
 * Listens to the microphone and writes how loud each band of speech is onto `target` as CSS
 * variables, every frame: `--ruby-level` (0 to 1, the loudest band) and `--ruby-level-0` …
 * `--ruby-level-{bands-1}`. Styles turn them into bar heights or a glow, so a voice moves the UI
 * without change detection. Returns a function that stops listening and frees the microphone.
 *
 * Asking for the microphone may fail (denied, no device, insecure page). Then nothing is written
 * and the styles show their resting state; dictation itself does not depend on this.
 */
export function watchMicLevel(target: HTMLElement, bands = 5): () => void {
  let stopped = false;
  let frame = 0;
  let stream: MediaStream | undefined;
  let audio: AudioContext | undefined;
  const levels = new Array<number>(bands).fill(0);

  const write = () => {
    levels.forEach((v, i) => target.style.setProperty(`--ruby-level-${i}`, v.toFixed(3)));
    target.style.setProperty('--ruby-level', Math.max(...levels).toFixed(3));
  };

  const start = async () => {
    const host: { navigator?: Partial<Navigator> } = globalThis;
    const media = host.navigator?.mediaDevices;
    if (typeof media?.getUserMedia !== 'function' || typeof AudioContext === 'undefined') {
      return;
    }
    try {
      stream = await media.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      // oxlint-disable-next-line preserve-caught-error -- Denying microphone access leaves the meter idle.
    } catch {
      return;
    }
    if (stopped) {
      release();
      return;
    }
    audio = new AudioContext();
    const analyser = audio.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.5;
    audio.createMediaStreamSource(stream).connect(analyser);

    const bins = new Uint8Array(analyser.frequencyBinCount);
    const hzPerBin = audio.sampleRate / analyser.fftSize;
    const lowBin = Math.floor(SPEECH_LOW_HZ / hzPerBin);
    // Bands are spaced on a log scale, as hearing is: the low voice range gets as many bars as the highs.
    const edges = Array.from({ length: bands + 1 }, (_, i) =>
      Math.round(lowBin * Math.pow(SPEECH_HIGH_HZ / SPEECH_LOW_HZ, i / bands)),
    );

    const tick = () => {
      analyser.getByteFrequencyData(bins);
      for (let b = 0; b < bands; b++) {
        const from = edges[b];
        const to = Math.max(from + 1, edges[b + 1]);
        let sum = 0;
        for (let i = from; i < to; i++) {
          sum += bins[i];
        }
        const raw = sum / (to - from) / 255;
        // A square root lifts normal speaking volume into the upper half of the bar.
        const next = raw < FLOOR ? 0 : Math.min(1, Math.sqrt((raw - FLOOR) / (1 - FLOOR)) * 1.15);
        const prev = levels[b];
        levels[b] = prev + (next - prev) * (next > prev ? ATTACK : RELEASE);
      }
      write();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  };

  const release = () => {
    stream?.getTracks().forEach((t) => t.stop());
    stream = undefined;
    void audio?.close().catch(() => undefined);
    audio = undefined;
  };

  start().catch((error: unknown) => reportError(error));
  return () => {
    stopped = true;
    cancelAnimationFrame(frame);
    release();
    levels.fill(0);
    write();
  };
}
