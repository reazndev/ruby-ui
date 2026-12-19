import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { rubyArrowUpRight } from '@reazndev/ruby-ui/icons';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { RubyMorphDialog, type RubyMorphDialogVariant } from '@reazndev/ruby-ui/showpiece';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-show-morph-dialog-page',
  imports: [SC_KIT, RubyMorphDialog, RubyButton, RubySelect],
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

      <sc-section
        title="Playground"
        [values]="{ variant: variant() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Variant
            <ruby-select
              [options]="variantOptions"
              [value]="variant()"
              (valueChange)="variant.set($event ?? 'stack')"
              aria-label="Variant"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-morph-dialog
            [variant]="variant()"
            src="sig/cover-2.jpg"
            title="Above the clouds"
            meta="Photo series · 2026"
          >
            <p>A summit caught between two layers of cloud at first light.</p>
          </ruby-morph-dialog>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
})
export class ShowMorphDialogPage {
  protected readonly rubyArrowUpRight = rubyArrowUpRight;
  protected readonly variant = signal<RubyMorphDialogVariant>('stack');
  protected readonly variantOptions = pickOptions<RubyMorphDialogVariant>(['stack', 'split']);
}
