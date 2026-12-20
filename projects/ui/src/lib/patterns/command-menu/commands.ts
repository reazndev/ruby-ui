import { commandScore } from '../../foundations/command-score';
import { nonZeroOr } from '../../foundations/numeric';
/*
 * The command menu's data and ranking. Framework-free.
 */
import { type RubyIconData } from '../../icons';

/** One entry in the command menu: an action, or a page of more commands. */
export interface RubyCommand {
  /** Unique across the whole tree; recent items are stored by id. */
  readonly id: string;
  readonly label: string;
  readonly icon?: RubyIconData;
  /** Heading the command is listed under. */
  readonly group?: string;
  /** Extra words that match, e.g. synonyms not in the label. */
  readonly keywords?: readonly string[];
  /** Its shortcut (`mod+shift+n`), shown as a Kbd chip. Bind it with `RubyHotkeys` to make it work outside the menu. */
  readonly shortcut?: string;
  /** Short text on the right, e.g. "Page" or a count. */
  readonly hint?: string;
  /** Opens a nested page that lists these commands. */
  readonly children?: readonly RubyCommand[];
  /** Search placeholder on the nested page. */
  readonly placeholder?: string;
  /** Secondary actions, listed in the action panel (mod+k). Their shortcuts work while the item is highlighted. */
  readonly actions?: readonly RubyCommand[];
  /** The primary action, run on Enter or click. */
  readonly run?: () => void;
  /** Listed but dimmed: the highlight skips it, and Enter, a click or its shortcut does nothing. */
  readonly disabled?: boolean;
}

/** A command as listed: with the pages it sits in when it was found by a search from further up. */
export interface RubyCommandHit {
  /** Unique within one listing. */
  readonly key: string;
  readonly command: RubyCommand;
  /** The pages between the listed page and the command. */
  readonly path: readonly RubyCommand[];
}

export interface RubyCommandSection {
  readonly name: string;
  readonly hits: readonly RubyCommandHit[];
}

const UNGROUPED = '';

interface Scored extends RubyCommandHit {
  readonly group: string;
  readonly score: number;
}

/** Every command under `commands`, nested ones with the pages on the way. */
function flatten(
  commands: readonly RubyCommand[],
  path: readonly RubyCommand[] = [],
): Array<{ command: RubyCommand; path: readonly RubyCommand[] }> {
  return commands.flatMap((command) => [
    { command, path },
    ...flatten(command.children ?? [], [...path, command]),
  ]);
}

/** Finds a command anywhere in the tree, with the pages above it. */
export function findCommand(commands: readonly RubyCommand[], id: string): RubyCommandHit | null {
  const found = flatten(commands).find((c) => c.command.id === id);
  return found ? { key: found.command.id, ...found } : null;
}

/** Splits commands into sections in the order their groups first appear. */
function sectionize(hits: ReadonlyArray<RubyCommandHit & { group: string }>): RubyCommandSection[] {
  const names = [...new Set(hits.map((h) => h.group))];
  return names.map((name) => ({ name, hits: hits.filter((h) => h.group === name) }));
}

/**
 * The sections to list for a page and a query. With no query, the page's commands in their order.
 * With one, every command below the page is ranked by cmdk's command-score, so a nested command
 * is found from the top; it keeps the group of the top-level page it lives under and shows that
 * page path. Sections follow their best hit. With `filter` off the commands already are the
 * results (a server search), so they keep their order and nothing is ranked or dropped.
 */
export function rankCommands(
  commands: readonly RubyCommand[],
  query: string,
  filter = true,
): RubyCommandSection[] {
  const q = query.trim();
  if (q === '' || !filter) {
    return sectionize(
      commands.map((command) => ({
        key: command.id,
        command,
        path: [],
        group: command.group ?? UNGROUPED,
      })),
    );
  }
  const scored: Scored[] = flatten(commands)
    .map(({ command, path }) => ({
      key: command.id,
      command,
      path,
      group: (path[0] ?? command).group ?? UNGROUPED,
      score: commandScore(command.label, q, command.keywords),
    }))
    .filter((s) => s.score > 0);
  const best = new Map<string, number>();
  scored.forEach((s) => best.set(s.group, Math.max(best.get(s.group) ?? 0, s.score)));
  return sectionize(
    [...scored].sort((a, b) =>
      nonZeroOr(best.get(b.group)! - best.get(a.group)!, b.score - a.score),
    ),
  );
}
