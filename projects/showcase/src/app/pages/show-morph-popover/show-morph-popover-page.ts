import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  RuButton,
  RuIconButton,
  RuMorphPopover,
  ruCopy,
  ruFileText,
  ruFolder,
  ruLink,
  ruListChecks,
  ruMail,
  ruMessageCircle,
  ruPlus,
  ruShare,
} from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-show-morph-popover-page',
  imports: [SC_KIT, RuMorphPopover, RuButton, RuIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Morphing popover" lede="The button you pressed grows into the popover.">
      <sc-versions>
        <sc-version name="pill" label="Pill to card (default)">
          <div class="stage-row">
            <ru-morph-popover label="Share" [icon]="ruShare">
              <div class="share">
                <div class="targets">
                  <button ruIconButton round variant="secondary" [icon]="ruMail" aria-label="Email"></button>
                  <button ruIconButton round variant="secondary" [icon]="ruMessageCircle" aria-label="Message"></button>
                  <button ruIconButton round variant="secondary" [icon]="ruLink" aria-label="Link"></button>
                </div>
                <div class="link">
                  <span>ruby.dev/p/dunes</span>
                  <button ruButton size="sm" variant="primary" [icon]="ruCopy">Copy</button>
                </div>
              </div>
            </ru-morph-popover>
          </div>
        </sc-version>
        <sc-version name="corner" label="Corner notch">
          <div class="stage-row end">
            <ru-morph-popover variant="corner" label="New" [icon]="ruPlus">
              <div class="menu">
                <button ruButton variant="ghost" [icon]="ruListChecks">Issue</button>
                <button ruButton variant="ghost" [icon]="ruFolder">Project</button>
                <button ruButton variant="ghost" [icon]="ruFileText">Document</button>
              </div>
            </ru-morph-popover>
          </div>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .stage-row { display: flex; width: 100%; min-height: 220px; align-items: flex-start; }
    .stage-row.end { justify-content: flex-end; }
    .share { display: grid; gap: 14px; }
    .targets { display: flex; gap: 10px; }
    .link {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      height: 40px;
      padding: 0 5px 0 14px;
      border-radius: var(--r);
      background: var(--n1-bot);
      box-shadow: inset 0 1px 2px var(--n1-inset), inset 0 0 0 1px var(--n1-ring);
      color: var(--fg-2);
      font-size: 13px;
    }
    .menu { display: grid; margin: 0 -8px -6px; }
    .menu button { justify-content: flex-start; width: 100%; place-items: center start; }
  `,
})
export class ShowMorphPopoverPage {
  protected readonly ruShare = ruShare;
  protected readonly ruPlus = ruPlus;
  protected readonly ruMail = ruMail;
  protected readonly ruMessageCircle = ruMessageCircle;
  protected readonly ruLink = ruLink;
  protected readonly ruCopy = ruCopy;
  protected readonly ruListChecks = ruListChecks;
  protected readonly ruFolder = ruFolder;
  protected readonly ruFileText = ruFileText;
}
