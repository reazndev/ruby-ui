import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuButton, RuMorphDialog, ruArrowUpRight } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-show-morph-dialog-page',
  imports: [SC_KIT, RuMorphDialog, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Morphing dialog" lede="A card opens into a dialog; its cover and title travel with it.">
      <sc-versions>
        <sc-version name="stack" label="Stacked card (default)">
          <ru-morph-dialog src="sig/cover-2.jpg" title="Dunes" meta="Pixel study · 2026">
            <p>A dithered landscape drawn one dot at a time, then shaded with a four-tone ramp.</p>
            <p>Built with the dither and pixel shaders from the effects set.</p>
            <button ruButton variant="primary" [iconEnd]="ruArrowUpRight">Open project</button>
          </ru-morph-dialog>
        </sc-version>
        <sc-version name="split" label="Row to split">
          <ru-morph-dialog variant="split" src="sig/cover-5.jpg" title="Night drive" meta="Album · 12 tracks">
            <p>Late-night synth tracks recorded on the road between two cities.</p>
            <p>Each cover is a frame from the drive, pixelated to match the sound.</p>
            <button ruButton variant="primary" [iconEnd]="ruArrowUpRight">Listen</button>
          </ru-morph-dialog>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
})
export class ShowMorphDialogPage {
  protected readonly ruArrowUpRight = ruArrowUpRight;
}
