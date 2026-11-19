import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuImage, RuImageReveal, ruRotateCcw } from '@ruby/ui';
import { MEDIA_IMPORTS, MEDIA_STYLES, SCENES } from '../media-shared/media';

interface Demo {
  readonly name: string;
  readonly label: string;
  readonly reveal: RuImageReveal;
  readonly photo: (typeof SCENES)[number];
}

@Component({
  selector: 'sc-media-image-page',
  imports: [MEDIA_IMPORTS, RuImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Image" lede="G2-clipped photos with a placeholder while they load.">
      <sc-versions>
        @for (d of demos; track d.name) {
          <sc-version [name]="d.name" [label]="d.label">
            <div class="col">
              <ru-image class="demo" [src]="shown()[d.name]" [placeholder]="d.photo.lqip" [alt]="d.photo.alt" [reveal]="d.reveal" ratio="3/2" />
              <button ruButton variant="ghost" size="sm" [icon]="replay" (click)="reload(d)">Reload</button>
            </div>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="While loading">
        @for (d of demos; track d.name) {
          <ru-image class="small" src="" [placeholder]="d.photo.lqip" [alt]="d.photo.alt" [reveal]="d.reveal" ratio="1" />
        }
      </sc-section>
    </sc-page>
  `,
  styles: [
    MEDIA_STYLES,
    `
      .small { width: 120px; --r-card: 16px; }
    `,
  ],
})
export class MediaImagePage {
  protected readonly replay = ruRotateCcw;
  protected readonly demos: readonly Demo[] = [
    { name: 'A', label: 'Blur up', reveal: 'blur', photo: SCENES[0] },
    { name: 'B', label: 'LED dots', reveal: 'dots', photo: SCENES[1] },
    { name: 'C', label: 'Sweep rise', reveal: 'rise', photo: SCENES[2] },
  ];
  protected readonly shown = signal<Record<string, string>>(Object.fromEntries(this.demos.map((d) => [d.name, d.photo.src])));

  /** Drops the photo and brings it back after a pause, as a slow network would. */
  protected reload(d: Demo): void {
    this.shown.update((s) => ({ ...s, [d.name]: '' }));
    setTimeout(() => this.shown.update((s) => ({ ...s, [d.name]: `${d.photo.src}?r=${Date.now()}` })), 1100);
  }
}
