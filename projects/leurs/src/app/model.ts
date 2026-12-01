import type { RuIconData } from '@reazndev/ruby-ui';

export interface LeursArg {
  readonly name: string;
  readonly required: boolean;
}

/** One command or subcommand of the bot, as listed in leurs/docs/commands.md. */
export interface LeursCommand {
  readonly module: string;
  /** Command and subcommand, e.g. "jobs buy". */
  readonly path: string;
  readonly args: readonly LeursArg[];
  readonly description: string;
  /** Extra prefix names, without the prefix. */
  readonly aliases: readonly string[];
  /** Discord permission the member needs. */
  readonly permission?: string;
  /** A context-menu entry (right-click, then Apps) instead of a typed command. */
  readonly menu?: boolean;
}

export interface LeursModule {
  readonly id: string;
  readonly label: string;
  readonly icon: RuIconData;
  readonly group: GroupId;
}

export type GroupId = 'server' | 'levels' | 'community' | 'fun' | 'integrations';
export type Mode = 'slash' | 'prefix';

export const PREFIX = '-';

/** The text a member types for a command, in slash or prefix form. */
export function usage(command: LeursCommand, mode: Mode): string {
  if (command.menu) return command.path;
  const args = command.args.map((a) => (a.required ? `<${a.name}>` : `[${a.name}]`));
  return [`${mode === 'slash' ? '/' : PREFIX}${command.path}`, ...args].join(' ');
}

export function commandId(command: LeursCommand): string {
  return `cmd-${(command.menu ? 'menu ' : '') + command.path}`.replace(/\s+/g, '-');
}
