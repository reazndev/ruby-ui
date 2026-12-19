/** Restoring the start time resumes this frame. Calling play repeatedly would leave the animation pending. */
export function resumeAnimation(
  animation: Animation,
  start: CSSNumberish | null,
  time: CSSNumberish | null,
): void {
  if (start !== null) {
    Object.assign(animation, { startTime: start });
    return;
  }
  animation.play();
  if (time !== null) {
    Object.assign(animation, { currentTime: time });
  }
}
