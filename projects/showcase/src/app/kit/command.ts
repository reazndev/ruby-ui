import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/button';
import { RubyCodeBlock, RubyCodeTab } from '@reazndev/ruby-ui/data';
import { rubyChevronDown } from '@reazndev/ruby-ui/icons';
import { RubyMenuImports } from '@reazndev/ruby-ui/menu';
import { PACKAGE_MANAGERS, type PackageManager } from '@showcase/preferences';

import { COMMANDS, ScManagerLabel, ScPackageManager } from './package-manager';

function commandFor(
  manager: PackageManager,
  { add, exec = '' }: { add?: string; exec?: string },
): string {
  return add !== undefined
    ? `${COMMANDS[manager].add} ${add}`
    : `${COMMANDS[manager].exec} ${exec}`;
}

/**
 * A shell command with a bun / npm menu in its tab: `add` installs a package, `exec` runs a binary.
 * One pick changes every command on the page and is kept for the next visit.
 */
@Component({
  selector: 'sc-command',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RubyCodeBlock, RubyCodeTab, RubyButtonImports, RubyMenuImports, ScManagerLabel],
  template: `
    <ruby-code-block
      lang="bash"
      [lineNumbers]="false"
      [code]="code()"
    >
      <button
        rubyCodeTab
        rubyButton
        variant="ghost"
        size="sm"
        [iconEnd]="chevronDown"
        [rubyMenuTrigger]="managers"
        [attr.aria-label]="manager() + ', package manager'"
      >
        <sc-manager-label [manager]="manager()" />
      </button>
    </ruby-code-block>
    <ng-template #managers>
      <ruby-menu>
        <div
          rubyMenuItemRadioGroup
          [value]="manager()"
          (valueChange)="packageManager.set($event)"
        >
          @for (option of options; track option) {
            <button
              rubyMenuItemRadio
              [value]="option"
            >
              <sc-manager-label
                class="row"
                [manager]="option"
              />
            </button>
          }
        </div>
      </ruby-menu>
    </ng-template>
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
    }
    /* Menu rows are larger than the tab, so their logos are too. */
    .row {
      --logo-size: 14px;
      gap: 8px;
    }
  `,
})
export class ScCommand {
  /** Package to install, e.g. `@reazndev/ruby-ui@1.0.0`. */
  readonly add = input<string>();
  /** Binary and arguments to run, e.g. `ng add @reazndev/ruby-ui`. */
  readonly exec = input<string>();

  protected readonly packageManager = inject(ScPackageManager);
  protected readonly manager = this.packageManager.current;
  protected readonly options = PACKAGE_MANAGERS;
  protected readonly chevronDown = rubyChevronDown;
  protected readonly code = computed(() =>
    commandFor(this.manager(), { add: this.add(), exec: this.exec() }),
  );
}
