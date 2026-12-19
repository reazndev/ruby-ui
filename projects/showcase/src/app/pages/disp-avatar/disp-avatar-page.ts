import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  RubyAvatar,
  RubyAvatarGroup,
  type RubyAvatarPerson,
  type RubyAvatarStatus,
} from '@reazndev/ruby-ui/display';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { TEAM } from '@showcase/pages/demo-people';
import { DISP_IMPORTS, DISP_STYLES } from '@showcase/pages/disp-shared/disp';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

const PHOTOS: Record<number, string> = { 1: 'media/hills-after.jpg', 3: 'media/wide-1.jpg' };
const CREW: RubyAvatarPerson[] = TEAM.slice(0, 12).map(({ name }, i) => ({ name, src: PHOTOS[i] }));
const STATUSES: RubyAvatarStatus[] = ['online', 'away', 'busy', 'offline', 'online'];

@Component({
  selector: 'sc-disp-avatar-page',
  imports: [DISP_IMPORTS, RubyAvatar, RubyAvatarGroup, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Avatar"
      lede="Picture or initials; the status dot sits in a cut-out."
    >
      <sc-section title="Avatar">
        @for (p of people; track p.name) {
          <ruby-avatar
            [name]="p.name"
            [src]="p.src"
            [status]="p.status"
            [size]="44"
          />
        }
        @for (p of people.slice(0, 3); track p.name) {
          <ruby-avatar
            [name]="p.name"
            [src]="p.src"
            [status]="p.status"
            shape="square"
            [size]="44"
          />
        }
      </sc-section>

      <sc-section title="Sizes">
        <ng-container *rubyLazy>
          @for (s of sizes; track s) {
            <ruby-avatar
              [name]="people[2].name"
              status="online"
              [size]="s"
            />
          }
        </ng-container>
      </sc-section>

      <sc-section title="Group: hover or tab in to fan out">
        <ng-container *rubyLazy>
          <div class="groups">
            <ruby-avatar-group
              [people]="crew.slice(0, 5)"
              [total]="13"
              [size]="40"
            />
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Group without a count">
        <ng-container *rubyLazy>
          <div class="groups">
            <ruby-avatar-group
              [people]="crew.slice(0, 5)"
              [size]="40"
            />
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Group sizes">
        <ng-container *rubyLazy>
          <div class="groups">
            <ruby-avatar-group
              [people]="crew.slice(0, 2)"
              [size]="32"
            />
            <ruby-avatar-group
              [people]="crew"
              [total]="40"
              [size]="28"
            />
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          size: size(),
          shape: shape(),
          status: status(),
          fallbackDelay: fallbackDelay(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Size
            <ruby-select
              [options]="sizeOptions"
              [value]="size()"
              (valueChange)="size.set($event ?? 36)"
              aria-label="Size"
          /></label>
          <label class="ctrl"
            >Shape
            <ruby-select
              [options]="shapeOptions"
              [value]="shape()"
              (valueChange)="shape.set($event ?? 'circle')"
              aria-label="Shape"
          /></label>
          <label class="ctrl"
            >Status
            <ruby-select
              [options]="statusOptions"
              [value]="statusPick()"
              (valueChange)="statusPick.set($event ?? 'none')"
              aria-label="Status"
          /></label>
          <label class="ctrl"
            >Fallback delay
            <ruby-select
              [options]="fallbackDelayOptions"
              [value]="fallbackDelay()"
              (valueChange)="fallbackDelay.set($event ?? 0)"
              aria-label="Fallback delay"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-avatar
            name="Toni Ruby"
            [size]="size()"
            [shape]="shape()"
            [status]="status()"
            [fallbackDelay]="fallbackDelay()"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    DISP_STYLES,
    `
      .groups {
        display: grid;
        justify-items: center;
        gap: 48px;
        width: 100%;
        padding-top: 36px;
      }
    `,
  ],
})
export class DispAvatarPage {
  protected readonly people = STATUSES.map((status, i) => ({ ...CREW[i], status }));
  protected readonly crew = CREW;
  protected readonly sizes = [24, 32, 40, 56, 72];
  protected readonly size = signal(36);
  protected readonly shape = signal<'circle' | 'square'>('circle');
  protected readonly sizeOptions = [24, 32, 36, 44, 56, 72].map((value) => ({
    value,
    label: `${value}`,
  }));
  protected readonly fallbackDelay = signal(0);
  protected readonly fallbackDelayOptions = [0, 300, 600, 1000].map((value) => ({
    value,
    label: `${value} ms`,
  }));
  protected readonly shapeOptions = pickOptions<'circle' | 'square'>(['circle', 'square']);
  protected readonly statusPick = signal<RubyAvatarStatus | 'none'>('none');
  protected readonly status = computed(() => {
    const status = this.statusPick();
    return status === 'none' ? null : status;
  });
  protected readonly statusOptions = pickOptions<RubyAvatarStatus | 'none'>([
    'none',
    'online',
    'away',
    'busy',
    'offline',
  ]);
}
