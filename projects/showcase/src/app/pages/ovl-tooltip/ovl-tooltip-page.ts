import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  RuIconButton,
  RuIconData,
  RuLayer,
  RuShape,
  RuTooltipTrigger,
  ruArchive,
  ruBold,
  ruClock,
  ruCode,
  ruItalic,
  ruLink,
  ruSend,
  ruTrash2,
  ruUnderline,
} from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { OVL_STYLES } from '../ovl-shared/ovl-shared';

interface Tool {
  icon: RuIconData;
  label: string;
  kbd: string;
  description?: string;
}

@Component({
  selector: 'sc-ovl-tooltip-page',
  imports: [SC_KIT, RuIconButton, RuShape, RuLayer, RuTooltipTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Tooltip" lede="Inverted labels with a key hint. Moving between triggers is instant and the tooltip glides.">
      <sc-versions>
        <sc-version name="A" label="Glide">
          <div class="tray" ruShape ruLayer="-2">
            @for (t of mail; track t.label) {
              <button ruIconButton [icon]="t.icon" [aria-label]="t.label" [ruTooltip]="t.label" [ruTooltipKbd]="t.kbd"></button>
            }
          </div>
        </sc-version>
        <sc-version name="B" label="Bump arrow">
          <div class="tray" ruShape ruLayer="-2">
            @for (t of format; track t.label) {
              <button
                ruIconButton
                [icon]="t.icon"
                [aria-label]="t.label"
                [ruTooltip]="t.label"
                [ruTooltipKbd]="t.kbd"
                ruTooltipArrow
                ruTooltipPlacement="bottom"
              ></button>
            }
          </div>
        </sc-version>
        <sc-version name="C" label="Rich">
          <div class="row">
            @for (t of rich; track t.label) {
              <button
                ruIconButton
                variant="secondary"
                [icon]="t.icon"
                [aria-label]="t.label"
                [ruTooltip]="t.label"
                [ruTooltipKbd]="t.kbd"
                [ruTooltipDescription]="t.description ?? ''"
              ></button>
            }
          </div>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: `
    ${OVL_STYLES}
    .tray { display: inline-flex; gap: 2px; padding: 4px; border-radius: 999px; }
  `,
})
export class OvlTooltipPage {
  protected readonly mail: Tool[] = [
    { icon: ruSend, label: 'Forward', kbd: 'f' },
    { icon: ruArchive, label: 'Archive', kbd: 'e' },
    { icon: ruClock, label: 'Snooze', kbd: 'h' },
    { icon: ruTrash2, label: 'Delete', kbd: '#' },
  ];
  protected readonly format: Tool[] = [
    { icon: ruBold, label: 'Bold', kbd: 'mod+b' },
    { icon: ruItalic, label: 'Italic', kbd: 'mod+i' },
    { icon: ruUnderline, label: 'Underline', kbd: 'mod+u' },
    { icon: ruCode, label: 'Code', kbd: 'mod+e' },
    { icon: ruLink, label: 'Link', kbd: 'mod+k' },
  ];
  protected readonly rich: Tool[] = [
    { icon: ruArchive, label: 'Archive', kbd: 'e', description: 'Moves the thread out of the inbox. Replies bring it back.' },
    { icon: ruClock, label: 'Snooze', kbd: 'h', description: 'Hides the thread until the time you pick.' },
  ];
}
