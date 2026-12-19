import {
  RUBY_SPEEDS,
  type RubyMotion,
  type RubyTheme,
  type RubyThemeMode,
} from '@reazndev/ruby-ui';
import {
  rubyArchive,
  rubyBell,
  rubyCopy,
  rubyCreditCard,
  rubyExternalLink,
  rubyFolder,
  rubyFolderPlus,
  rubyInbox,
  rubyLink,
  rubyListChecks,
  rubyMoon,
  rubyPalette,
  rubySettings,
  rubySquarePen,
  rubyStar,
  rubySun,
  rubyTimer,
  rubyUser,
  rubyUserPlus,
} from '@reazndev/ruby-ui/icons';
import { type RubyCommand } from '@reazndev/ruby-ui/patterns';

/** Demo data for the command menu: a small issue tracker. `say` reports what ran. */
export function demoCommands(
  theme: RubyTheme,
  motion: RubyMotion,
  say: (text: string) => void,
): RubyCommand[] {
  const linkActions = (name: string): RubyCommand[] => [
    {
      id: `${name}-tab`,
      label: 'Open in new tab',
      icon: rubyExternalLink,
      shortcut: 'mod+enter',
      run: () => say(`${name} in a new tab`),
    },
    {
      id: `${name}-copy`,
      label: 'Copy link',
      icon: rubyCopy,
      shortcut: 'mod+shift+c',
      run: () => say(`Copied ${name} link`),
    },
    {
      id: `${name}-star`,
      label: 'Add to favorites',
      icon: rubyStar,
      shortcut: 'mod+shift+f',
      run: () => say(`Starred ${name}`),
    },
    {
      id: `${name}-archive`,
      label: 'Archive',
      icon: rubyArchive,
      shortcut: 'mod+shift+backspace',
      run: () => say(`Archived ${name}`),
    },
  ];
  const project = (id: string, label: string): RubyCommand => ({
    id,
    label,
    icon: rubyFolder,
    actions: linkActions(label),
    run: () => say(label),
  });
  const themes: Array<[RubyThemeMode, string, typeof rubySun]> = [
    ['light', 'Light', rubySun],
    ['dark', 'Dark', rubyMoon],
  ];

  return [
    {
      id: 'new-issue',
      label: 'New issue',
      icon: rubySquarePen,
      group: 'Actions',
      shortcut: 'mod+shift+o',
      keywords: ['create', 'task'],
      run: () => say('New issue'),
    },
    {
      id: 'new-project',
      label: 'New project',
      icon: rubyFolderPlus,
      group: 'Actions',
      run: () => say('New project'),
    },
    {
      id: 'invite',
      label: 'Invite people',
      icon: rubyUserPlus,
      group: 'Actions',
      keywords: ['member', 'team'],
      actions: [
        {
          id: 'invite-link',
          label: 'Copy invite link',
          icon: rubyLink,
          shortcut: 'mod+shift+c',
          run: () => say('Copied invite link'),
        },
      ],
      run: () => say('Invite people'),
    },
    {
      id: 'inbox',
      label: 'Inbox',
      icon: rubyInbox,
      group: 'Go to',
      hint: '3',
      actions: linkActions('Inbox'),
      run: () => say('Inbox'),
    },
    {
      id: 'my-issues',
      label: 'My issues',
      icon: rubyListChecks,
      group: 'Go to',
      actions: linkActions('My issues'),
      run: () => say('My issues'),
    },
    {
      id: 'projects',
      label: 'Projects',
      icon: rubyFolder,
      group: 'Go to',
      hint: '4',
      placeholder: 'Search projects',
      children: [
        project('p-ruby', 'Ruby UI'),
        project('p-portfolio', 'Portfolio'),
        project('p-site', 'Marketing site'),
        project('p-mobile', 'Mobile app'),
      ],
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: rubySettings,
      group: 'Go to',
      shortcut: 'mod+,',
      placeholder: 'Search settings',
      children: [
        { id: 's-account', label: 'Account', icon: rubyUser, run: () => say('Account') },
        {
          id: 's-notifications',
          label: 'Notifications',
          icon: rubyBell,
          run: () => say('Notifications'),
        },
        {
          id: 's-billing',
          label: 'Billing',
          icon: rubyCreditCard,
          keywords: ['plan', 'invoice'],
          run: () => say('Billing'),
        },
      ],
    },
    {
      id: 'theme',
      label: 'Change theme',
      icon: rubyPalette,
      group: 'Preferences',
      keywords: ['dark', 'light', 'appearance'],
      placeholder: 'Pick a theme',
      children: themes.map(([mode, label, icon]) => ({
        id: `theme-${mode}`,
        label,
        icon,
        run: () => theme.mode.set(mode),
      })),
    },
    {
      id: 'speed',
      label: 'Motion speed',
      icon: rubyTimer,
      group: 'Preferences',
      keywords: ['animation', 'reduce'],
      placeholder: 'Pick a speed',
      children: RUBY_SPEEDS.map((s, i) => ({
        id: `speed-${i}`,
        label: s.name,
        hint: `×${s.factor}`,
        run: () => motion.setSpeed(i),
      })),
    },
  ];
}
