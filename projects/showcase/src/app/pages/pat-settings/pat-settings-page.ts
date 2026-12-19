import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubySettingsImports, type RubySettingsLayout } from '@reazndev/ruby-ui/patterns';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-pat-settings-page',
  imports: [
    SC_KIT,
    RubySettingsImports,
    RubyButton,
    RubySwitch,
    RubySegmented,
    RubyToggle,
    RubySelect,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Settings section"
      lede="Label, description and one control per row."
    >
      <sc-section>
        <sc-versions>
          <sc-version
            name="stacked"
            label="Stacked, default"
          >
            <ruby-settings-section
              class="demo"
              heading="Notifications"
              description="Where we reach you."
              layout="stacked"
            >
              <ruby-settings-row
                label="Email"
                description="A daily digest of your issues."
              >
                <ruby-switch [(checked)]="email" />
              </ruby-settings-row>
              <ruby-settings-row
                label="Desktop"
                description="Mentions and assignments."
              >
                <ruby-switch [(checked)]="desktop" />
              </ruby-settings-row>
              <ruby-settings-row label="Density">
                <ruby-segmented
                  [(value)]="density"
                  aria-label="Density"
                >
                  <button rubyToggle="compact">Compact</button>
                  <button rubyToggle="comfy">Comfy</button>
                </ruby-segmented>
              </ruby-settings-row>
              <ruby-settings-row
                label="Export"
                description="Every issue as CSV."
              >
                <button
                  rubyButton
                  size="sm"
                  >Export</button
                >
              </ruby-settings-row>
            </ruby-settings-section>
          </sc-version>
        </sc-versions>
      </sc-section>

      <sc-section title="Aside">
        <ng-container *rubyLazy>
          <ruby-settings-section
            class="demo"
            heading="Notifications"
            description="Where we reach you."
            layout="aside"
          >
            <ruby-settings-row
              label="Email"
              description="A daily digest of your issues."
            >
              <ruby-switch [(checked)]="email" />
            </ruby-settings-row>
            <ruby-settings-row
              label="Desktop"
              description="Mentions and assignments."
            >
              <ruby-switch [(checked)]="desktop" />
            </ruby-settings-row>
            <ruby-settings-row label="Density">
              <ruby-segmented
                [(value)]="density"
                aria-label="Density"
              >
                <button rubyToggle="compact">Compact</button>
                <button rubyToggle="comfy">Comfy</button>
              </ruby-segmented>
            </ruby-settings-row>
            <ruby-settings-row
              label="Export"
              description="Every issue as CSV."
            >
              <button
                rubyButton
                size="sm"
                >Export</button
              >
            </ruby-settings-row>
          </ruby-settings-section>
        </ng-container>
      </sc-section>

      <sc-section title="Loading">
        <ng-container *rubyLazy>
          <ruby-settings-section
            class="demo"
            heading="Notifications"
            description="Where we reach you."
            loading
          >
            <ruby-settings-row
              label="Email"
              description="A daily digest of your issues."
            >
              <ruby-switch [(checked)]="email" />
            </ruby-settings-row>
            <ruby-settings-row
              label="Desktop"
              description="Mentions and assignments."
            >
              <ruby-switch [(checked)]="desktop" />
            </ruby-settings-row>
          </ruby-settings-section>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ layout: layout(), loading: loading() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Layout
            <ruby-select
              [options]="layoutOptions"
              [value]="layout()"
              (valueChange)="layout.set($event ?? 'stacked')"
              aria-label="Layout"
          /></label>
          <ruby-switch [(checked)]="loading">Loading</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-settings-section
            class="demo"
            heading="Notifications"
            description="Where we reach you."
            [layout]="layout()"
            [loading]="loading()"
          >
            <ruby-settings-row
              label="Email"
              description="A daily digest of your issues."
            >
              <ruby-switch [(checked)]="email" />
            </ruby-settings-row>
            <ruby-settings-row
              label="Desktop"
              description="Mentions and assignments."
            >
              <ruby-switch [(checked)]="desktop" />
            </ruby-settings-row>
          </ruby-settings-section>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo {
      width: 100%;
    }
  `,
})
export class PatSettingsPage {
  protected readonly layout = signal<RubySettingsLayout>('stacked');
  protected readonly layoutOptions = pickOptions<RubySettingsLayout>(['stacked', 'aside']);
  protected readonly loading = signal(false);
  protected readonly email = signal(true);
  protected readonly desktop = signal(false);
  protected readonly density = signal<'compact' | 'comfy'>('comfy');
}
