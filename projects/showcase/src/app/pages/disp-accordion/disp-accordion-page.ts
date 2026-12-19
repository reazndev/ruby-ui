import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  type RubyAccordionBodyAlign,
  RubyAccordionImports,
  type RubyAccordionLook,
} from '@reazndev/ruby-ui/display';
import {
  rubyBell,
  rubyCalendar,
  rubyCreditCard,
  rubyDatabase,
  rubyLock,
  rubyUsers,
} from '@reazndev/ruby-ui/icons';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { DISP_IMPORTS, DISP_STYLES } from '@showcase/pages/disp-shared/disp';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-disp-accordion-page',
  imports: [DISP_IMPORTS, RubyAccordionImports, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Accordion"
      lede="Group related content into sections people can open and close."
    >
      <sc-section>
        <ruby-accordion value="shipping">
          <ruby-accordion-item
            value="shipping"
            title="When will my order arrive?"
          >
            Orders ship within two business days. Standard delivery takes three to five business
            days.
          </ruby-accordion-item>
          <ruby-accordion-item
            value="returns"
            title="How do I return an item?"
          >
            Start a return within 30 days of delivery. We email a prepaid label after your request.
          </ruby-accordion-item>
          <ruby-accordion-item
            value="refunds"
            title="When will I get my refund?"
          >
            Refunds go back to your original payment method within five business days after we
            receive the return.
          </ruby-accordion-item>
        </ruby-accordion>
      </sc-section>

      <sc-section
        title="Keep several answers open"
        description="Set type to multiple so readers can compare answers without closing the first one."
      >
        <ng-container *rubyLazy>
          <ruby-accordion
            type="multiple"
            [value]="['delivery', 'pickup']"
          >
            <ruby-accordion-item
              value="delivery"
              title="Home delivery"
              >Choose a delivery window at checkout.</ruby-accordion-item
            >
            <ruby-accordion-item
              value="pickup"
              title="Store pickup"
              >Pickup is free and ready within two hours.</ruby-accordion-item
            >
            <ruby-accordion-item
              value="express"
              title="Express delivery"
              >Order before noon for next-day delivery.</ruby-accordion-item
            >
          </ruby-accordion>
        </ng-container>
      </sc-section>

      <sc-section
        title="Disable an item"
        description="Lock an item while keeping the rest of the list available."
      >
        <ng-container *rubyLazy>
          <ruby-accordion>
            <ruby-accordion-item
              value="standard"
              title="Standard returns"
              >Return eligible items within 30 days.</ruby-accordion-item
            >
            <ruby-accordion-item
              value="final-sale"
              title="Final sale"
              disabled
              >Final sale items cannot be returned.</ruby-accordion-item
            >
            <ruby-accordion-item
              value="damaged"
              title="Damaged items"
              >Contact support within seven days for a replacement.</ruby-accordion-item
            >
          </ruby-accordion>
        </ng-container>
      </sc-section>

      <sc-section
        title="Group rows in a tray"
        description="The tray look places related options inside one recessed well."
      >
        <ng-container *rubyLazy>
          <ruby-accordion
            look="tray"
            type="multiple"
            [value]="['email']"
          >
            <ruby-accordion-item
              value="email"
              title="Email updates"
              >Get dispatch and delivery updates by email.</ruby-accordion-item
            >
            <ruby-accordion-item
              value="text"
              title="Text updates"
              >Get a text when your parcel is out for delivery.</ruby-accordion-item
            >
            <ruby-accordion-item
              value="phone"
              title="Call me"
              >Ask the carrier to call before delivery.</ruby-accordion-item
            >
          </ruby-accordion>
        </ng-container>
      </sc-section>

      <sc-section
        title="Add an icon to every item"
        description="Icons help readers scan a short list of distinct topics."
      >
        <ng-container *rubyLazy>
          <ruby-accordion>
            <ruby-accordion-item
              value="card"
              title="Card payment"
              [icon]="creditCard"
              >Visa and Mastercard are accepted.</ruby-accordion-item
            >
            <ruby-accordion-item
              value="business"
              title="Business account"
              [icon]="users"
              >Invoice payments are available for business accounts.</ruby-accordion-item
            >
            <ruby-accordion-item
              value="updates"
              title="Order updates"
              [icon]="bell"
              >Get dispatch and delivery updates by email.</ruby-accordion-item
            >
          </ruby-accordion>
        </ng-container>
      </sc-section>

      <sc-section
        title="Disable the whole accordion"
        description="Lock every item at once."
      >
        <ng-container *rubyLazy>
          <ruby-accordion disabled>
            <ruby-accordion-item
              value="schedule"
              title="Schedule"
              [icon]="calendar"
              >Timelines, reminders and conflict checks.</ruby-accordion-item
            >
            <ruby-accordion-item
              value="storage"
              title="Storage"
              [icon]="database"
              >18 GB of 50 GB used.</ruby-accordion-item
            >
            <ruby-accordion-item
              value="vault"
              title="Vault"
              [icon]="lock"
              >Locked by your admin.</ruby-accordion-item
            >
          </ruby-accordion>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          look: look(),
          type: type(),
          bodyAlign: bodyAlign(),
          disabled: disabled(),
          keepMounted: keepMounted(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Look
            <ruby-select
              [options]="lookOptions"
              [value]="look()"
              (valueChange)="look.set($event ?? 'stack')"
              aria-label="Look"
          /></label>
          <label class="ctrl"
            >Type
            <ruby-select
              [options]="typeOptions"
              [value]="type()"
              (valueChange)="type.set($event ?? 'single')"
              aria-label="Type"
          /></label>
          <label class="ctrl"
            >Body align
            <ruby-select
              [options]="bodyAlignOptions"
              [value]="bodyAlign()"
              (valueChange)="bodyAlign.set($event ?? 'start')"
              aria-label="Body align"
          /></label>
          <ruby-switch [(checked)]="icons">Icons</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
          <ruby-switch [(checked)]="keepMounted">Keep mounted</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-accordion
            [look]="look()"
            [type]="type()"
            [bodyAlign]="bodyAlign()"
            [disabled]="disabled()"
          >
            <ruby-accordion-item
              value="schedule"
              title="Schedule"
              [icon]="icons() ? calendar : undefined"
              [keepMounted]="keepMounted()"
              >Timelines, reminders and conflict checks.</ruby-accordion-item
            >
            <ruby-accordion-item
              value="payments"
              title="Payments"
              [icon]="icons() ? creditCard : undefined"
              [keepMounted]="keepMounted()"
              >Cards, invoices and refunds in one place.</ruby-accordion-item
            >
            <ruby-accordion-item
              value="alerts"
              title="Alerts"
              [icon]="icons() ? bell : undefined"
              [keepMounted]="keepMounted()"
              >Choose what pings you and when.</ruby-accordion-item
            >
          </ruby-accordion>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [DISP_STYLES],
})
export class DispAccordionPage {
  protected readonly lock = rubyLock;
  protected readonly calendar = rubyCalendar;
  protected readonly database = rubyDatabase;
  protected readonly creditCard = rubyCreditCard;
  protected readonly users = rubyUsers;
  protected readonly bell = rubyBell;
  protected readonly look = signal<RubyAccordionLook>('stack');
  protected readonly type = signal<'single' | 'multiple'>('single');
  protected readonly bodyAlign = signal<RubyAccordionBodyAlign>('start');
  protected readonly icons = signal(false);
  protected readonly disabled = signal(false);
  protected readonly keepMounted = signal(true);
  protected readonly lookOptions = pickOptions<RubyAccordionLook>(['stack', 'tray']);
  protected readonly bodyAlignOptions = pickOptions<RubyAccordionBodyAlign>(['start', 'title']);
  protected readonly typeOptions = pickOptions<'single' | 'multiple'>(['single', 'multiple']);
}
