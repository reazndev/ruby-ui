import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { rubyArrowUpRight } from '@reazndev/ruby-ui/icons';
import { RubyMorphDialog } from '@reazndev/ruby-ui/showpiece';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-show-morph-dialog-page',
  imports: [SC_KIT, RubyMorphDialog, RubyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Morphing dialog" lede="A card opens into a dialog; its cover and title travel with it.">
      <sc-versions>
        <sc-version name="stack" label="Stacked card (default)">
          <ruby-morph-dialog src="sig/cover-2.jpg" title="Dunes" meta="Pixel study · 2026">
            <p>A dithered landscape drawn one dot at a time, then shaded with a four-tone ramp.</p>
            <p>Built with the dither and pixel shaders from the effects set.</p>
            <button rubyButton variant="primary" [iconEnd]="rubyArrowUpRight">Open project</button>
          </ruby-morph-dialog>
        </sc-version>
        <sc-version name="split" label="Row to split">
          <ruby-morph-dialog
            variant="split"
            src="sig/cover-5.jpg"
            title="Night drive"
            meta="Album · 12 tracks">
            <p>Late-night synth tracks recorded on the road between two cities.</p>
            <p>Each cover is a frame from the drive, pixelated to match the sound.</p>
            <button rubyButton variant="primary" [iconEnd]="rubyArrowUpRight">Listen</button>
          </ruby-morph-dialog>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
})
export class ShowMorphDialogPage {
  protected readonly rubyArrowUpRight = rubyArrowUpRight;
}
