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
        <sc-version name="Label" label="ruTooltip, default">
          <div class="tray" ruShape ruLayer="-2">
            @for (t of mail; track t.label) {
              <button ruIconButton [icon]="t.icon" [aria-label]="t.label" [ruTooltip]="t.label" [ruTooltipKbd]="t.kbd"></button>
            }
          </div>
        </sc-version>
        <sc-version name="Rich" label="+ ruTooltipDescription">
          <div class="tray" ruShape ruLayer="-2">
            @for (t of rich; track t.label) {
              <button
                ruIconButton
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

      <sc-section title="Placements and a disabled trigger">
        <div class="tray" ruShape ruLayer="-2">
          @for (t of format; track t.label; let i = $index) {
            <button
              ruIconButton
              [icon]="t.icon"
              [aria-label]="t.label"
              [ruTooltip]="t.label"
              [ruTooltipKbd]="t.kbd"
              [ruTooltipPlacement]="i % 2 ? 'bottom' : 'top'"
              [disabled]="i === format.length - 1"
            ></button>
          }
        </div>
      </sc-section>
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
  protected readonly rich: Tool[] = [
    { icon: ruSend, label: 'Forward', kbd: 'f' },
    { icon: ruArchive, label: 'Archive', kbd: 'e', description: 'Moves the thread out of the inbox. Replies bring it back.' },
    { icon: ruClock, label: 'Snooze', kbd: 'h', description: 'Hides the thread until the time you pick.' },
    { icon: ruTrash2, label: 'Delete', kbd: '#', description: 'Moves the thread to the bin for 30 days.' },
  ];
  protected readonly format: Tool[] = [
    { icon: ruBold, label: 'Bold', kbd: 'mod+b' },
    { icon: ruItalic, label: 'Italic', kbd: 'mod+i' },
    { icon: ruCode, label: 'Code', kbd: 'mod+e' },
    { icon: ruLink, label: 'Link', kbd: 'mod+k' },
  ];
}
