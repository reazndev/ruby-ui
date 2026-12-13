import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import {
  RubyIconData,
  rubyArchive,
  rubyBold,
  rubyClock,
  rubyCode,
  rubyItalic,
  rubyLink,
  rubySend,
  rubyTrash2,
} from '@reazndev/ruby-ui/icons';
import { RubyTooltipTrigger } from '@reazndev/ruby-ui/overlays';
import { SC_KIT } from '../../kit/kit';
import { OVL_STYLES } from '../ovl-shared/ovl-shared';

interface Tool {
  icon: RubyIconData;
  label: string;
  kbd: string;
  description?: string;
}

@Component({
  selector: 'sc-ovl-tooltip-page',
  imports: [SC_KIT, RubyIconButton, RubyShape, RubyLayer, RubyTooltipTrigger, RubySegmented, RubyToggle, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Tooltip" lede="Inverted labels with a key hint. Moving between triggers is instant and the tooltip glides.">
      <sc-versions>
        <sc-version name="Label" label="rubyTooltip, default">
          <div class="tray" rubyShape rubyLayer="-1">
            @for (t of mail; track t.label) {
              <button rubyIconButton [icon]="t.icon" [aria-label]="t.label" [rubyTooltip]="t.label" [rubyTooltipKbd]="t.kbd"></button>
            }
          </div>
        </sc-version>
        <sc-version name="Rich" label="+ rubyTooltipDescription">
          <div class="tray" rubyShape rubyLayer="-1">
            @for (t of rich; track t.label) {
              <button
                rubyIconButton
                [icon]="t.icon"
                [aria-label]="t.label"
                [rubyTooltip]="t.label"
                [rubyTooltipKbd]="t.kbd"
                [rubyTooltipDescription]="t.description ?? ''"
              ></button>
            }
          </div>
        </sc-version>
      </sc-versions>

      <sc-section title="Placements and a disabled trigger">
        <div class="tray" rubyShape rubyLayer="-1">
          @for (t of format; track t.label; let i = $index) {
            <button
              rubyIconButton
              [icon]="t.icon"
              [aria-label]="t.label"
              [rubyTooltip]="t.label"
              [rubyTooltipKbd]="t.kbd"
              [rubyTooltipPlacement]="i % 2 ? 'bottom' : 'top'"
              [disabled]="i === format.length - 1 ? 'soft' : false"
            ></button>
          }
        </div>
      </sc-section>

      <sc-section title="Live">
        <div class="controls">
          <ruby-segmented [value]="placement()" (valueChange)="placement.set($event ?? 'top')" aria-label="Placement">
            @for (p of placements; track p) {
              <button [rubyToggle]="p">{{ p }}</button>
            }
          </ruby-segmented>
          <ruby-switch [(checked)]="withKbd">Key hint</ruby-switch>
          <ruby-switch [(checked)]="withDescription">Description</ruby-switch>
          <ruby-switch [(checked)]="longText">Long text</ruby-switch>
        </div>
        <div class="tray" rubyShape rubyLayer="-1">
          <button
            rubyIconButton
            [icon]="send"
            aria-label="Forward"
            [rubyTooltip]="longText() ? 'Forward to everyone on the thread, including people added later' : 'Forward'"
            [rubyTooltipKbd]="withKbd() ? 'f' : ''"
            [rubyTooltipDescription]="withDescription() ? (longText() ? longDescription : 'Sends a copy with the attachments.') : ''"
            [rubyTooltipPlacement]="placement()"
          ></button>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    ${OVL_STYLES}
    .tray { display: inline-flex; gap: 2px; padding: 4px; border-radius: 999px; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; width: 100%; margin-bottom: 16px; }
  `,
})
export class OvlTooltipPage {
  protected readonly placements = ['top', 'right', 'bottom', 'left'] as const;
  protected readonly placement = signal<(typeof this.placements)[number]>('top');
  protected readonly withKbd = signal(true);
  protected readonly withDescription = signal(false);
  protected readonly longText = signal(false);
  protected readonly send = rubySend;
  protected readonly longDescription =
    'Sends a copy of the whole thread with its attachments. People you add later see it in their inbox, and replies come back to everyone.';
  protected readonly mail: Tool[] = [
    { icon: rubySend, label: 'Forward', kbd: 'f' },
    { icon: rubyArchive, label: 'Archive', kbd: 'e' },
    { icon: rubyClock, label: 'Snooze', kbd: 'h' },
    { icon: rubyTrash2, label: 'Delete', kbd: '#' },
  ];
  protected readonly rich: Tool[] = [
    { icon: rubySend, label: 'Forward', kbd: 'f' },
    { icon: rubyArchive, label: 'Archive', kbd: 'e', description: 'Moves the thread out of the inbox. Replies bring it back.' },
    { icon: rubyClock, label: 'Snooze', kbd: 'h', description: 'Hides the thread until the time you pick.' },
    { icon: rubyTrash2, label: 'Delete', kbd: '#', description: 'Moves the thread to the bin for 30 days.' },
  ];
  protected readonly format: Tool[] = [
    { icon: rubyBold, label: 'Bold', kbd: 'mod+b' },
    { icon: rubyItalic, label: 'Italic', kbd: 'mod+i' },
    { icon: rubyCode, label: 'Code', kbd: 'mod+e' },
    { icon: rubyLink, label: 'Link', kbd: 'mod+k' },
  ];
}
