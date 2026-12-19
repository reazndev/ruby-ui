import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import {
  rubyBox,
  rubyCode,
  rubyFileText,
  rubyGlobe,
  RubyIcon,
  rubyLayers,
  rubyMessageCircle,
  rubySparkles,
  rubyUsers,
  rubyZap,
} from '@reazndev/ruby-ui/icons';
import { RubyNavMenuImports, type RubyNavMenuVariant } from '@reazndev/ruby-ui/navigation';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-nav-menu-page',
  imports: [SC_KIT, RubyNavMenuImports, RubyIcon, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Navigation menu"
      lede="One panel slides and resizes between triggers."
    >
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version
            [name]="v.name"
            [label]="v.label"
          >
            <div class="bar">
              <ruby-nav-menu
                [variant]="v.variant"
                aria-label="Main"
              >
                <ruby-nav-item label="Products">
                  <ng-template rubyNavContent>
                    <div class="grid">
                      @for (p of products; track p.title) {
                        <a
                          rubyNavLink
                          href="#"
                          (click)="$event.preventDefault()"
                        >
                          <span class="badge"><ruby-icon [icon]="p.icon" /></span>
                          <span class="text"
                            ><b>{{ p.title }}</b
                            ><small>{{ p.text }}</small></span
                          >
                        </a>
                      }
                    </div>
                  </ng-template>
                </ruby-nav-item>
                <ruby-nav-item label="Docs">
                  <ng-template rubyNavContent>
                    <div class="col">
                      @for (d of docs; track d.title) {
                        <a
                          rubyNavLink
                          href="#"
                          (click)="$event.preventDefault()"
                          ><ruby-icon [icon]="d.icon" />{{ d.title }}</a
                        >
                      }
                    </div>
                  </ng-template>
                </ruby-nav-item>
                <ruby-nav-item label="Company">
                  <ng-template rubyNavContent>
                    <div class="col">
                      <a
                        rubyNavLink
                        href="#"
                        (click)="$event.preventDefault()"
                        ><ruby-icon [icon]="rubyUsers" />About</a
                      >
                      <a
                        rubyNavLink
                        href="#"
                        (click)="$event.preventDefault()"
                        ><ruby-icon [icon]="rubyGlobe" />Careers</a
                      >
                    </div>
                  </ng-template>
                </ruby-nav-item>
                <ruby-nav-item
                  label="Pricing"
                  href="#"
                />
              </ruby-nav-menu>
            </div>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Disabled item">
        <ng-container *rubyLazy>
          <div class="bar">
            <ruby-nav-menu aria-label="Main">
              <ruby-nav-item label="Products">
                <ng-template rubyNavContent>
                  <div class="grid">
                    @for (p of products; track p.title) {
                      <a
                        rubyNavLink
                        href="#"
                        (click)="$event.preventDefault()"
                      >
                        <span class="badge"><ruby-icon [icon]="p.icon" /></span>
                        <span class="text"
                          ><b>{{ p.title }}</b
                          ><small>{{ p.text }}</small></span
                        >
                      </a>
                    }
                  </div>
                </ng-template>
              </ruby-nav-item>
              <ruby-nav-item label="Docs">
                <ng-template rubyNavContent>
                  <div class="col">
                    @for (d of docs; track d.title) {
                      <a
                        rubyNavLink
                        href="#"
                        (click)="$event.preventDefault()"
                        ><ruby-icon [icon]="d.icon" />{{ d.title }}</a
                      >
                    }
                  </div>
                </ng-template>
              </ruby-nav-item>
              <ruby-nav-item
                label="Company"
                disabled
              >
                <ng-template rubyNavContent>
                  <div class="col">
                    <a
                      rubyNavLink
                      href="#"
                      (click)="$event.preventDefault()"
                      ><ruby-icon [icon]="rubyUsers" />About</a
                    >
                    <a
                      rubyNavLink
                      href="#"
                      (click)="$event.preventDefault()"
                      ><ruby-icon [icon]="rubyGlobe" />Careers</a
                    >
                  </div>
                </ng-template>
              </ruby-nav-item>
              <ruby-nav-item
                label="Pricing"
                href="#"
              />
            </ruby-nav-menu>
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          variant: variant(),
          disableCompany: disableCompany(),
          currentPricing: currentPricing(),
        }"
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
              (valueChange)="variant.set($event ?? 'slide')"
              aria-label="Variant"
          /></label>
          <ruby-switch [(checked)]="disableCompany">Disable Company</ruby-switch>
          <ruby-switch [(checked)]="currentPricing">Pricing current</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <div class="bar">
            <ruby-nav-menu
              [variant]="variant()"
              aria-label="Main"
            >
              <ruby-nav-item label="Products">
                <ng-template rubyNavContent>
                  <div class="grid">
                    @for (p of products; track p.title) {
                      <a
                        rubyNavLink
                        href="#"
                        (click)="$event.preventDefault()"
                      >
                        <span class="badge"><ruby-icon [icon]="p.icon" /></span>
                        <span class="text"
                          ><b>{{ p.title }}</b
                          ><small>{{ p.text }}</small></span
                        >
                      </a>
                    }
                  </div>
                </ng-template>
              </ruby-nav-item>
              <ruby-nav-item label="Docs">
                <ng-template rubyNavContent>
                  <div class="col">
                    @for (d of docs; track d.title) {
                      <a
                        rubyNavLink
                        href="#"
                        (click)="$event.preventDefault()"
                        ><ruby-icon [icon]="d.icon" />{{ d.title }}</a
                      >
                    }
                  </div>
                </ng-template>
              </ruby-nav-item>
              <ruby-nav-item
                label="Company"
                [disabled]="disableCompany()"
              >
                <ng-template rubyNavContent>
                  <div class="col">
                    <a
                      rubyNavLink
                      href="#"
                      (click)="$event.preventDefault()"
                      ><ruby-icon [icon]="rubyUsers" />About</a
                    >
                    <a
                      rubyNavLink
                      href="#"
                      (click)="$event.preventDefault()"
                      ><ruby-icon [icon]="rubyGlobe" />Careers</a
                    >
                  </div>
                </ng-template>
              </ruby-nav-item>
              <ruby-nav-item
                label="Pricing"
                href="#"
                [current]="currentPricing()"
              />
            </ruby-nav-menu>
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .ctrl {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: var(--fg-2);
    }
    .bar {
      align-self: flex-start;
      display: flex;
      justify-content: center;
      width: 100%;
      padding-bottom: 220px;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 200px));
      gap: 2px;
    }
    .col {
      display: grid;
      gap: 2px;
      min-width: 180px;
    }
    .col ruby-icon {
      font-size: 15px;
      color: var(--fg-3);
    }
    .badge {
      display: grid;
      place-items: center;
      flex: none;
      width: 32px;
      height: 32px;
      border-radius: 10px;
      background: var(--hover-fill);
      color: var(--accent-fg);
      font-size: 16px;
    }
    .text {
      display: grid;
      gap: 1px;
      min-width: 0;
    }
    b {
      font-weight: 550;
    }
    small {
      color: var(--fg-3);
      font-size: 12px;
    }
    @media (max-width: 520px) {
      .grid {
        grid-template-columns: minmax(0, 220px);
      }
    }
  `,
})
export class NavMenuPage {
  protected readonly rubyUsers = rubyUsers;
  protected readonly rubyGlobe = rubyGlobe;
  protected readonly disableCompany = signal(false);
  protected readonly currentPricing = signal(false);
  protected readonly variant = signal<RubyNavMenuVariant>('slide');
  protected readonly variantOptions = pickOptions<RubyNavMenuVariant>(['slide', 'morph']);
  protected readonly versions: Array<{ name: string; label: string; variant: RubyNavMenuVariant }> =
    [
      { name: 'slide', label: 'Sliding panel (default)', variant: 'slide' },
      { name: 'morph', label: 'Morphing join', variant: 'morph' },
    ];
  protected readonly products = [
    { icon: rubyBox, title: 'Sites', text: 'Deploy on push' },
    { icon: rubyZap, title: 'Functions', text: 'Run at the edge' },
    { icon: rubySparkles, title: 'Agents', text: 'Ship with AI' },
    { icon: rubyLayers, title: 'Storage', text: 'Blobs and KV' },
  ];
  protected readonly docs = [
    { icon: rubyFileText, title: 'Guides' },
    { icon: rubyCode, title: 'API reference' },
    { icon: rubyMessageCircle, title: 'Community' },
  ];
}
