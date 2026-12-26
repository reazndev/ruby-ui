import { NgComponentOutlet } from '@angular/common';
import { Component, effect, inject, input, type Type } from '@angular/core';
import { PreviewState } from '@showcase/browse/preview';

/** One of the showcase's looping previews, playing while `playing` is on. */
@Component({
  selector: 'media-ambient',
  imports: [NgComponentOutlet],
  providers: [PreviewState],
  template: `<ng-container [ngComponentOutlet]="preview()" />`,
  styles: `
    :host {
      position: relative;
      display: grid;
      grid-template: minmax(0, 1fr) / minmax(0, 1fr);
      place-items: center;
      width: 100%;
      height: 100%;
    }
  `,
})
export class Ambient {
  readonly preview = input.required<Type<unknown>>();
  readonly playing = input(true);

  constructor() {
    const state = inject(PreviewState);
    effect(() => state.visible.set(this.playing()));
  }
}
