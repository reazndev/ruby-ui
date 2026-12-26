import { Component } from '@angular/core';
import { RubyButton, RubyIconButton, RubySplitButton } from '@reazndev/ruby-ui/actions';
import { RubyAttachment, RubyPromptComposer } from '@reazndev/ruby-ui/ai';
import { RubyLineChart } from '@reazndev/ruby-ui/charts';
import {
  rubyArrowUpRight,
  rubyBookOpen,
  rubyCopy,
  rubyDownload,
  rubyHistory,
  RubyIcon,
  rubyLayers,
  rubyLayoutGrid,
  rubyPaperclip,
  rubyPencil,
  rubyRocket,
  rubyScale,
  rubyTrash2,
  rubyWrench,
} from '@reazndev/ruby-ui/icons';
import { RubyCardImports } from '@reazndev/ruby-ui/layout';
import { RubyMenuImports } from '@reazndev/ruby-ui/overlays';
import { RubyRangeCalendar } from '@reazndev/ruby-ui/pickers';

import { CardStop, TabsStop } from './take-stops';

/** The README's images. tools/media/readme.mjs photographs each `data-shot` by its name. */
@Component({
  selector: 'media-readme',
  imports: [
    CardStop,
    RubyAttachment,
    RubyButton,
    RubyCardImports,
    RubyIcon,
    RubyIconButton,
    RubyLineChart,
    RubyMenuImports,
    RubyPromptComposer,
    RubyRangeCalendar,
    RubySplitButton,
    TabsStop,
  ],
  template: `
    @for (button of buttons; track button.id) {
      <div
        class="button"
        [attr.data-shot]="'button-' + button.id"
      >
        <a
          rubyButton
          size="lg"
          [variant]="button.primary ? 'primary' : 'secondary'"
          [icon]="button.icon"
          [iconEnd]="arrow"
          >{{ button.label }}</a
        >
      </div>
    }

    @for (heading of headings; track heading.id) {
      <div
        class="heading"
        [attr.data-shot]="'heading-' + heading.id"
        ><ruby-icon [icon]="heading.icon" />{{ heading.label }}</div
      >
    }

    @for (card of cards; track card.id) {
      <div
        class="tile"
        [attr.data-shot]="'card-' + card.id"
      >
        <ruby-card
          layer="0"
          notch="bottom-right"
        >
          <div class="media">
            @switch (card.id) {
              @case ('tabs') {
                <media-tabs-stop />
              }
              @case ('card') {
                <media-card-stop />
              }
              @case ('menu') {
                <ruby-split-button
                  size="lg"
                  placement="bottom-end"
                  [menu]="more"
                  menuLabel="Open the menu"
                  >Deploy</ruby-split-button
                >
              }
              @case ('calendar') {
                <ruby-range-calendar
                  bare
                  [startDate]="from"
                  [endDate]="to"
                />
              }
              @case ('charts') {
                <ruby-line-chart
                  [labels]="days"
                  [series]="series"
                  aria-label="Requests per day"
                />
              }
              @case ('composer') {
                <ruby-prompt-composer
                  look="tray"
                  value="Round the corners"
                >
                  <ruby-attachment name="brief.pdf" />
                  <button
                    rubyIconButton
                    round
                    [icon]="clip"
                    aria-label="Attach a file"
                  ></button>
                </ruby-prompt-composer>
              }
            }
          </div>
          <div class="caption">
            <strong>{{ card.title }}</strong>
            <span>{{ card.text }}</span>
          </div>
          <button
            rubyCardAction
            rubyIconButton
            round
            size="lg"
            variant="secondary"
            [icon]="arrow"
            aria-label="Open"
          ></button>
        </ruby-card>
      </div>
    }

    <ng-template #more>
      <ruby-menu>
        <button rubyMenuItem><ruby-icon [icon]="pencil" />Rename</button>
        <button rubyMenuItem><ruby-icon [icon]="copy" />Duplicate</button>
        <button
          rubyMenuItem
          danger
          ><ruby-icon [icon]="trash" />Delete</button
        >
      </ruby-menu>
    </ng-template>
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      width: 1360px;
      height: 100vh;
    }
    .button {
      padding: 4px 8px 4px 0;
    }
    .heading {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      height: 30px;
      padding-right: 4px;
      color: var(--fg);
      font-size: 22px;
      line-height: 30px;
      letter-spacing: -0.025em;
      font-weight: 650;
    }
    .heading ruby-icon {
      color: var(--fg-3);
      font-size: 20px;
    }
    .tile {
      box-sizing: border-box;
      width: 440px;
      height: 336px;
      padding: 7px;
    }
    ruby-card {
      height: 100%;
      --card-pad: 8px 8px 20px 22px;
    }
    .media {
      display: grid;
      grid-template: 224px / minmax(0, 1fr);
      place-items: center;
      margin-left: -14px;
      overflow: hidden;
    }
    .caption {
      display: grid;
      gap: 5px;
    }
    .caption strong {
      font-size: 19px;
      line-height: 1.1;
      letter-spacing: -0.02em;
      font-weight: 650;
    }
    .caption span {
      color: var(--fg-2);
      font-size: 14.5px;
      line-height: 1.3;
    }
    media-tabs-stop {
      zoom: 0.86;
    }
    media-card-stop {
      zoom: 1.05;
    }
    /* The open menu ends under the toggle, so the pair is centred as one. */
    ruby-split-button {
      align-self: start;
      margin: 32px 0 0 66px;
    }
    ruby-range-calendar {
      zoom: 0.8;
    }
    ruby-line-chart {
      width: 370px;
      --ruby-line-chart-height: 190px;
    }
    ruby-prompt-composer {
      width: 350px;
    }
  `,
})
export class Readme {
  protected readonly arrow = rubyArrowUpRight;
  protected readonly clip = rubyPaperclip;
  protected readonly pencil = rubyPencil;
  protected readonly copy = rubyCopy;
  protected readonly trash = rubyTrash2;

  protected readonly buttons = [
    { id: 'showcase', label: 'Showcase', icon: rubyRocket, primary: true },
    { id: 'guides', label: 'Component guides', icon: rubyBookOpen, primary: false },
    { id: 'changelog', label: 'Changelog', icon: rubyHistory, primary: false },
    { id: 'browse', label: 'Browse all components', icon: rubyLayoutGrid, primary: false },
  ];
  protected readonly headings = [
    { id: 'components', label: 'Components', icon: rubyLayoutGrid },
    { id: 'install', label: 'Install', icon: rubyDownload },
    { id: 'guides', label: 'Guides', icon: rubyBookOpen },
    { id: 'opinions', label: 'Opinions', icon: rubyLayers },
    { id: 'develop', label: 'Develop', icon: rubyWrench },
    { id: 'license', label: 'License', icon: rubyScale },
  ];
  protected readonly cards = [
    { id: 'tabs', title: 'Tabs', text: 'The active tab joins its panel' },
    { id: 'card', title: 'Card', text: 'The corner curves around its button' },
    { id: 'menu', title: 'Menu', text: 'Grows from the button that opened it' },
    { id: 'calendar', title: 'Calendar', text: 'Pick one day or a range' },
    { id: 'charts', title: 'Charts', text: 'Line, area, bar and donut' },
    { id: 'composer', title: 'Prompt composer', text: 'Text, files and dictation' },
  ];
  protected readonly days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  protected readonly series = [{ name: 'Requests', values: [42, 58, 51, 74, 69, 88, 80] }];
  protected readonly from = new Date(2026, 11, 8);
  protected readonly to = new Date(2026, 11, 17);
}
