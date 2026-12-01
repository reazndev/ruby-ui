import { Injectable, computed, signal } from '@angular/core';
import { COMMANDS } from './commands.data';
import { GroupId, LeursCommand, LeursModule, Mode, commandId } from './model';
import { GROUPS, MODULES } from './modules';

export type GroupFilter = GroupId | 'all';

export interface ModuleSection {
  readonly module: LeursModule;
  readonly commands: readonly LeursCommand[];
}

const byId = new Map(MODULES.map((m) => [m.id, m]));

export function moduleOf(command: LeursCommand): LeursModule {
  return byId.get(command.module) ?? { id: command.module, label: command.module, icon: MODULES[0].icon, group: 'server' };
}

function matches(command: LeursCommand, words: readonly string[]): boolean {
  if (words.length === 0) return true;
  const haystack = [command.path, command.description, moduleOf(command).label, command.permission ?? '', ...command.aliases]
    .join(' ')
    .toLowerCase();
  return words.every((w) => haystack.includes(w));
}

/** Search, filter and display mode of the command browser, shared with the ⌘K menu. */
@Injectable({ providedIn: 'root' })
export class BrowserState {
  readonly all = COMMANDS;
  readonly query = signal('');
  readonly mode = signal<Mode>('slash');
  readonly group = signal<GroupFilter>('all');
  /** The card to flash after jumping to it. */
  readonly flashed = signal<string | null>(null);

  private readonly words = computed(() =>
    this.query()
      .toLowerCase()
      .replace(/^[/-]/, '')
      .split(/\s+/)
      .filter(Boolean),
  );

  /** Commands that match the search, before the group filter. */
  private readonly hits = computed(() => this.all.filter((c) => matches(c, this.words())));

  readonly counts = computed(() => {
    const counts: Record<GroupFilter, number> = { all: 0, server: 0, levels: 0, community: 0, fun: 0, integrations: 0 };
    for (const c of this.hits()) {
      counts.all++;
      counts[moduleOf(c).group]++;
    }
    return counts;
  });

  readonly sections = computed<ModuleSection[]>(() => {
    const group = this.group();
    const hits = this.hits();
    return MODULES.filter((m) => group === 'all' || m.group === group)
      .map((module) => ({ module, commands: hits.filter((c) => c.module === module.id) }))
      .filter((s) => s.commands.length > 0);
  });

  readonly groups = GROUPS;

  /** Clears the filters, then scrolls to the command's card and flashes it. */
  reveal(command: LeursCommand): void {
    this.query.set('');
    this.group.set('all');
    const id = commandId(command);
    this.flashed.set(null);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        this.flashed.set(id);
        setTimeout(() => this.flashed.update((f) => (f === id ? null : f)), 1800);
      }),
    );
  }
}
