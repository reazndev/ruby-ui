import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal } from '@angular/core';
import { RuMotion } from '../../foundations/motion/motion';
import { RuShape, ShapeGeometry, ShapeKind, shapesPath } from '../../foundations/shape';
import { skeletonSweepPhase } from '../skeleton-styles';
import { Bone } from './measure';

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
 * them, clipped to their outlines. Created by `ruSkeleton`; not used in templates.
 */
@Component({
  selector: 'ru-bones',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: RuShape, inputs: ['ruShape'] }],
  template: `
    @if (!motion.instant() && clip()) {
      <span class="ru-bones-sweep" [style.clip-path]="clip()" [style.--phase.ms]="phase()"></span>
    }
  `,
  host: {
    'aria-hidden': 'true',
    inert: '',
    'data-layer': '-1',
  },
})
export class RuBones {
  readonly bones = signal<readonly Bone[]>([]);

  protected readonly motion = inject(RuMotion);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly shape = inject(RuShape);
  private readonly outlines = computed(() => this.bones().map(geometry));

  /** The shape kind: the bones as outlines. */
  readonly kind: ShapeKind = () => this.outlines();

  protected readonly clip = computed(() => {
    const outlines = this.outlines();
    if (!outlines.length) return '';
    const smooth = parseFloat(getComputedStyle(this.host).getPropertyValue('--smooth')) || 0;
    return `path('${shapesPath(outlines, smooth)}')`;
  });

  /** Every region's sweep runs on one clock, so regions that load together shine together. */
  protected readonly phase = computed(() => skeletonSweepPhase(this.motion));

  draw(bones: readonly Bone[]): void {
    this.bones.set(bones);
    this.shape.redraw();
  }
}
