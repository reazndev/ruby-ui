import { requireElement } from '../targets';

/**
 * ng-primitives' slider track only sets the value on press. Passing the press on to the thumb it
 * focused lets the pointer keep dragging from anywhere on the track.
 */
export function dragFromTrack(event: PointerEvent): void {
  const slider = requireElement(event.currentTarget, Element).parentElement;
  queueMicrotask(() =>
    slider?.querySelector('[role="slider"]:focus')?.dispatchEvent(
      new PointerEvent('pointerdown', {
        pointerId: event.pointerId,
        pointerType: event.pointerType,
        isPrimary: event.isPrimary,
        button: event.button,
        buttons: event.buttons,
        clientX: event.clientX,
        clientY: event.clientY,
        cancelable: true,
      }),
    ),
  );
}
