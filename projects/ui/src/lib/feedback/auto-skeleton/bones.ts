import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  signal,
} from '@angular/core';

import { type Bone } from './measure';
import { RubyMotion } from '../../foundations/motion/motion';
import { nonZeroOr } from '../../foundations/numeric';
import { type ShapeGeometry, shapesPath } from '../../foundations/shape/geometry';
import { type ShapeKind } from '../../foundations/shape/kinds';
import { RubyShape } from '../../foundations/shape/shape';
import { skeletonSweepPhase } from '../skeleton-styles';

const geometry = (bone: Bone): ShapeGeometry =>
  bone.geometry ?? {
    points: [
      [bone.x, bone.y],
      [bone.x + bone.width, bone.y],
      [bone.x + bone.width, bone.y + bone.height],
      [bone.x, bone.y + bone.height],
    ],
    radii: bone.radii,
  };

/**
 * The bones of one skeleton region: every bone is an outline of a single −1 field surface drawn by
 * the shape engine (G2 corners, own gradient, inner shadow), and one light sweep crosses all of
 * them, clipped to their outlines. Created by `rubySkeleton`; not used in templates.
 */
@Component({
  selector: 'ruby-bones',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: RubyShape, inputs: ['rubyShape'] }],
  template: `
    @if (!motion.instant() && clip()) {
      <span
        class="ruby-bones-sweep"
        [style.clip-path]="clip()"
        [style.--phase.ms]="phase()"
      ></span>
    }
  `,
  host: {
    'aria-hidden': 'true',
    inert: '',
    'data-layer': '-1',
  },
})
export class RubyBones {
  readonly bones = signal<readonly Bone[]>([]);

  protected readonly motion = inject(RubyMotion);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly shape = inject(RubyShape);
  private readonly outlines = computed(() => this.bones().map(geometry));

  protected readonly clip = computed(() => {
    const outlines = this.outlines();
    if (outlines.length === 0) {
      return '';
    }
    const smooth = nonZeroOr(
      parseFloat(getComputedStyle(this.host).getPropertyValue('--smooth')),
      0,
    );
    return `path('${shapesPath(outlines, smooth)}')`;
  });

  /** Every region's sweep runs on one clock, so regions that load together shine together. */
  protected readonly phase = computed(() => skeletonSweepPhase(this.motion));

  /** The shape kind: the bones as outlines. */
  readonly kind: ShapeKind = () => this.outlines();

  draw(bones: readonly Bone[]): void {
    this.bones.set(bones);
    this.shape.redraw();
  }
}
