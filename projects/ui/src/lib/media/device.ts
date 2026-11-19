import { ChangeDetectionStrategy, Component, ElementRef, ViewEncapsulation, computed, input, viewChild } from '@angular/core';
import { ShapeKind, rectShape, tabsShape } from '../foundations/shape/kinds';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuIcon } from '../icons/icon';
import { ruLock } from '../icons/icons';
import { RuShapeClip } from '../signature/shape-clip/shape-clip';
import { topCutShape } from './kinds';

/**
 * - `phone`: a G2 body with side keys; the screen has a notch (`cutout="notch"`) cut by the shape
 *   engine around the speaker, or a floating island (`cutout="island"`).
 * - `laptop`: a lid whose screen is notched around the camera, on a wider base with a thumb scoop.
 * - `browser`: a window whose active tab melts into the toolbar with two inverted corners.
 */
export type RuDeviceKind = 'phone' | 'laptop' | 'browser';
export type RuDeviceCutout = 'notch' | 'island';

/**
 * A device frame around media or live UI. The content fills the screen and is clipped to its G2
 * outline, notch included. Size it with `--device-w`.
 *
 *   <ru-device kind="phone" cutout="island"><img src="screen.png" alt="…" /></ru-device>
 *   <ru-device kind="browser" url="ruby-ui.dev" tab="Showcase">…live component…</ru-device>
 */
@Component({
  selector: 'ru-device',
  imports: [RuShape, RuShapeClip, RuLayer, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-device', '[attr.data-kind]': 'kind()', '[attr.data-cutout]': 'kind() === "phone" ? cutout() : null' },
  template: `
    @if (kind() === 'phone') {
      <span class="ru-device-keys" aria-hidden="true"><i></i><i></i><i></i></span>
    }
    <div class="ru-device-body" [ruShape]="bodyKind()" [ruShapeTarget]="tabEl()?.nativeElement" ruLayer="1">
      @if (kind() === 'browser') {
        <span #tabEl class="ru-device-tab">{{ tab() }}</span>
        <div class="ru-device-bar" aria-hidden="true">
          <span class="ru-device-lights"><i></i><i></i><i></i></span>
          <span class="ru-device-url" ruShape ruLayer="-1"><ru-icon [icon]="lockIcon" />{{ url() }}</span>
        </div>
      }
      <div class="ru-device-screen" [ruShape]="screenKind()" [ruShapeTarget]="camEl()?.nativeElement" ruLayer="-2">
        <div class="ru-device-media" ruShapeClip><ng-content /></div>
        @if (kind() === 'laptop' || (kind() === 'phone' && cutout() === 'notch')) {
          <span #cam class="ru-device-cam" aria-hidden="true"></span>
        }
        @if (kind() === 'phone' && cutout() === 'island') {
          <span class="ru-device-island" data-theme="dark" aria-hidden="true"></span>
        }
      </div>
    </div>
    @if (kind() === 'laptop') {
      <div class="ru-device-base" [ruShape]="cut" ruLayer="1" aria-hidden="true"></div>
    }
  `,
  styleUrl: './device.scss',
})
export class RuDevice {
  readonly kind = input<RuDeviceKind>('phone');
  /** Phone only: a notch cut from the screen, or a floating island. */
  readonly cutout = input<RuDeviceCutout>('island');
  /** Browser only: the address shown in the toolbar. */
  readonly url = input<string>('');
  /** Browser only: the active tab's title. */
  readonly tab = input<string>('');

  protected readonly cut = topCutShape;
  protected readonly lockIcon = ruLock;
  protected readonly tabEl = viewChild<ElementRef<HTMLElement>>('tabEl');
  protected readonly camEl = viewChild<ElementRef<HTMLElement>>('cam');
  protected readonly bodyKind = computed<ShapeKind>(() => (this.kind() === 'browser' ? tabsShape : rectShape));
  protected readonly screenKind = computed<ShapeKind>(() => (this.camEl() ? topCutShape : rectShape));
}
