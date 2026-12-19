import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButton, RubyIconButton } from '@reazndev/ruby-ui/actions';
import {
  rubyCopy,
  rubyFileText,
  rubyFolder,
  rubyLink,
  rubyListChecks,
  rubyMail,
  rubyMessageCircle,
  rubyPlus,
  rubyShare,
} from '@reazndev/ruby-ui/icons';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { RubyMorphPopover, type RubyMorphPopoverVariant } from '@reazndev/ruby-ui/showpiece';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-show-morph-popover-page',
  imports: [SC_KIT, RubyMorphPopover, RubyButton, RubyIconButton, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Morphing popover"
      lede="The button you pressed grows into the popover."
    >
      <sc-versions>
        <sc-version
          name="pill"
          label="Pill to card (default)"
        >
          <div class="stage-row">
            <ruby-morph-popover
              label="Share"
              [icon]="rubyShare"
            >
              <div class="share">
                <div class="targets">
                  <button
                    rubyIconButton
                    round
                    variant="secondary"
                    [icon]="rubyMail"
                    aria-label="Email"
                  ></button>
                  <button
                    rubyIconButton
                    round
                    variant="secondary"
                    [icon]="rubyMessageCircle"
                    aria-label="Message"
                  ></button>
                  <button
                    rubyIconButton
                    round
                    variant="secondary"
                    [icon]="rubyLink"
                    aria-label="Link"
                  ></button>
                </div>
                <div class="link">
                  <span>ruby.dev/p/dunes</span>
                  <button
                    rubyButton
                    size="sm"
                    variant="primary"
                    [icon]="rubyCopy"
                    >Copy</button
                  >
                </div>
              </div>
            </ruby-morph-popover>
          </div>
        </sc-version>
        <sc-version
          name="corner"
          label="Corner notch"
        >
          <div class="stage-row end">
            <ruby-morph-popover
              variant="corner"
              label="New"
              [icon]="rubyPlus"
            >
              <div class="menu">
                <button
                  rubyButton
                  variant="ghost"
                  [icon]="rubyListChecks"
                  >Issue</button
                >
                <button
                  rubyButton
                  variant="ghost"
                  [icon]="rubyFolder"
                  >Project</button
                >
                <button
                  rubyButton
                  variant="ghost"
                  [icon]="rubyFileText"
                  >Document</button
                >
              </div>
            </ruby-morph-popover>
          </div>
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
              (valueChange)="variant.set($event ?? 'pill')"
              aria-label="Variant"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <div
            class="stage-row"
            [class.end]="variant() === 'corner'"
          >
            <ruby-morph-popover
              [variant]="variant()"
              label="New"
              [icon]="rubyPlus"
            >
              <div class="menu">
                <button
                  rubyButton
                  variant="ghost"
                  [icon]="rubyListChecks"
                  >Issue</button
                >
                <button
                  rubyButton
                  variant="ghost"
                  [icon]="rubyFolder"
                  >Project</button
                >
                <button
                  rubyButton
                  variant="ghost"
                  [icon]="rubyFileText"
                  >Document</button
                >
              </div>
            </ruby-morph-popover>
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .stage-row {
      display: flex;
      width: 100%;
      min-height: 220px;
      align-items: flex-start;
    }
    .stage-row.end {
      justify-content: flex-end;
    }
    .share {
      display: grid;
      gap: 14px;
    }
    .targets {
      display: flex;
      gap: 10px;
    }
    .link {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      height: 40px;
      padding: 0 5px 0 14px;
      border-radius: var(--r);
      background: var(--n1-bot);
      box-shadow:
        inset 0 1px 2px var(--n1-inset),
        inset 0 0 0 1px var(--n1-ring);
      color: var(--fg-2);
      font-size: 13px;
    }
    .menu {
      display: grid;
      margin: 0 -8px -6px;
    }
    .menu button {
      justify-content: flex-start;
      width: 100%;
      place-items: center start;
    }
  `,
})
export class ShowMorphPopoverPage {
  protected readonly rubyShare = rubyShare;
  protected readonly rubyPlus = rubyPlus;
  protected readonly rubyMail = rubyMail;
  protected readonly rubyMessageCircle = rubyMessageCircle;
  protected readonly rubyLink = rubyLink;
  protected readonly rubyCopy = rubyCopy;
  protected readonly rubyListChecks = rubyListChecks;
  protected readonly rubyFolder = rubyFolder;
  protected readonly rubyFileText = rubyFileText;
  protected readonly variant = signal<RubyMorphPopoverVariant>('pill');
  protected readonly variantOptions = pickOptions<RubyMorphPopoverVariant>(['pill', 'corner']);
}
