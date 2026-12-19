import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import {
  rubyArchive,
  rubyBold,
  rubyClock,
  rubyCode,
  type RubyIconData,
  rubyItalic,
  rubyLink,
  rubySend,
  rubyTrash2,
} from '@reazndev/ruby-ui/icons';
import { RubyTooltipTrigger } from '@reazndev/ruby-ui/overlays';
import { type RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { OVL_STYLES } from '@showcase/pages/ovl-shared/ovl-shared';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

interface Tool {
  icon: RubyIconData;
  label: string;
  kbd: string;
  description?: string;
}

@Component({
  selector: 'sc-ovl-tooltip-page',
  imports: [
    SC_KIT,
    RubyIconButton,
    RubyShape,
    RubyLayer,
    RubyTooltipTrigger,
    RubySelect,
    RubySwitch,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Tooltip"
      lede="Inverted labels with a key hint. Moving between triggers is instant and the tooltip glides."
    >
      <sc-versions>
        <sc-version
          name="Label"
          label="rubyTooltip, default"
        >
          <div
            class="tray"
            rubyShape
            rubyLayer="-1"
          >
            @for (t of mail; track t.label) {
              <button
                rubyIconButton
                [icon]="t.icon"
                [aria-label]="t.label"
                [rubyTooltip]="t.label"
                [rubyTooltipKbd]="t.kbd"
              ></button>
            }
          </div>
        </sc-version>
        <sc-version
          name="Rich"
          label="+ rubyTooltipDescription"
        >
          <div
            class="tray"
            rubyShape
            rubyLayer="-1"
          >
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
        <ng-container *rubyLazy>
          <div
            class="tray"
            rubyShape
            rubyLayer="-1"
          >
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
        </ng-container>
      </sc-section>

      <sc-section title="Long text">
        <ng-container *rubyLazy>
          <div
            class="tray"
            rubyShape
            rubyLayer="-1"
          >
            <button
              rubyIconButton
              [icon]="send"
              aria-label="Forward"
              rubyTooltip="Forward to everyone on the thread, including people added later"
              rubyTooltipKbd="f"
              [rubyTooltipDescription]="longDescription"
            ></button>
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          placement: placement(),
          kbd: kbd(),
          description: description(),
          disabled: disabled(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Placement
            <ruby-select
              [options]="placementOptions"
              [value]="placement()"
              (valueChange)="placement.set($event ?? 'top')"
              aria-label="Placement"
          /></label>
          <label class="ctrl"
            >Key hint
            <ruby-select
              [options]="kbdOptions"
              [value]="kbd()"
              (valueChange)="kbd.set($event ?? 'f')"
              aria-label="Key hint"
          /></label>
          <label class="ctrl"
            >Description
            <ruby-select
              [options]="descriptionOptions"
              [value]="description()"
              (valueChange)="description.set($event ?? '')"
              aria-label="Description"
          /></label>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <div
            class="tray"
            rubyShape
            rubyLayer="-1"
          >
            <button
              rubyIconButton
              [icon]="send"
              aria-label="Forward"
              rubyTooltip="Forward"
              [rubyTooltipPlacement]="placement()"
              [rubyTooltipKbd]="kbd()"
              [rubyTooltipDescription]="description()"
              [rubyTooltipDisabled]="disabled()"
            ></button>
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    ${OVL_STYLES}
    .tray {
      display: inline-flex;
      gap: 2px;
      padding: 4px;
      border-radius: 999px;
    }
  `,
})
export class OvlTooltipPage {
  protected readonly placement = signal<'top' | 'right' | 'bottom' | 'left'>('top');
  protected readonly kbd = signal('f');
  protected readonly description = signal('');
  protected readonly disabled = signal(false);
  protected readonly placementOptions = pickOptions(['top', 'right', 'bottom', 'left'] as const);
  protected readonly kbdOptions: Array<RubyPickOption<string>> = [
    { value: 'f', label: 'F' },
    { value: 'mod+k', label: 'Mod K' },
    { value: '', label: 'None' },
  ];
  protected readonly descriptionOptions: Array<RubyPickOption<string>> = [
    { value: '', label: 'None' },
    { value: 'Sends a copy with the attachments.', label: 'Short' },
  ];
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
    {
      icon: rubyArchive,
      label: 'Archive',
      kbd: 'e',
      description: 'Moves the thread out of the inbox. Replies bring it back.',
    },
    {
      icon: rubyClock,
      label: 'Snooze',
      kbd: 'h',
      description: 'Hides the thread until the time you pick.',
    },
    {
      icon: rubyTrash2,
      label: 'Delete',
      kbd: '#',
      description: 'Moves the thread to the bin for 30 days.',
    },
  ];
  protected readonly format: Tool[] = [
    { icon: rubyBold, label: 'Bold', kbd: 'mod+b' },
    { icon: rubyItalic, label: 'Italic', kbd: 'mod+i' },
    { icon: rubyCode, label: 'Code', kbd: 'mod+e' },
    { icon: rubyLink, label: 'Link', kbd: 'mod+k' },
  ];
}
