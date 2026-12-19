import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { rubyArrowUpRight } from '@reazndev/ruby-ui/icons';
import { RubyMorphDialog } from '@reazndev/ruby-ui/showpiece';
import { SC_KIT } from '@showcase/kit/kit';

@Component({
  selector: 'sc-show-morph-dialog-page',
  imports: [SC_KIT, RubyMorphDialog, RubyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Morphing dialog"
      lede="A card opens into a dialog; its cover and title travel with it."
    >
      <sc-versions>
        <sc-version
          name="stack"
          label="Stacked card (default)"
        >
          <ruby-morph-dialog
            src="sig/cover-2.jpg"
            title="Above the clouds"
            meta="Photo series · 2026"
          >
            <p>A summit caught between two layers of cloud at first light.</p>
            <p>Shot over three mornings from the same ridge.</p>
            <button
              rubyButton
              variant="primary"
              [iconEnd]="rubyArrowUpRight"
              >Open project</button
            >
          </ruby-morph-dialog>
        </sc-version>
        <sc-version
          name="split"
          label="Row to split"
        >
          <ruby-morph-dialog
            variant="split"
            src="sig/cover-5.jpg"
            title="Sea of clouds"
            meta="Album · 12 tracks"
          >
            <p>Slow ambient tracks written above the tree line.</p>
            <p>The cover is the view from the hut where they were recorded.</p>
            <button
              rubyButton
              variant="primary"
              [iconEnd]="rubyArrowUpRight"
              >Listen</button
            >
          </ruby-morph-dialog>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
})
export class ShowMorphDialogPage {
  protected readonly rubyArrowUpRight = rubyArrowUpRight;
}
