import {
  RU_SPEEDS,
  RuCommand,
  RuMotion,
  RuThemeMode,
  RuTheme,
  ruArchive,
  ruBell,
  ruCopy,
  ruCreditCard,
  ruExternalLink,
  ruFolder,
  ruFolderPlus,
  ruInbox,
  ruLink,
  ruListChecks,
  ruMonitor,
  ruMoon,
  ruPalette,
  ruSettings,
  ruSquarePen,
  ruStar,
  ruSun,
  ruTimer,
  ruUser,
  ruUserPlus,
} from '@reazndev/ruby-ui';

/** Demo data for the command menu: a small issue tracker. `say` reports what ran. */
export function demoCommands(theme: RuTheme, motion: RuMotion, say: (text: string) => void): RuCommand[] {
  const linkActions = (name: string): RuCommand[] => [
    { id: `${name}-tab`, label: 'Open in new tab', icon: ruExternalLink, shortcut: 'mod+enter', run: () => say(`${name} in a new tab`) },
    { id: `${name}-copy`, label: 'Copy link', icon: ruCopy, shortcut: 'mod+shift+c', run: () => say(`Copied ${name} link`) },
    { id: `${name}-star`, label: 'Add to favorites', icon: ruStar, shortcut: 'mod+shift+f', run: () => say(`Starred ${name}`) },
    { id: `${name}-archive`, label: 'Archive', icon: ruArchive, shortcut: 'mod+shift+backspace', run: () => say(`Archived ${name}`) },
  ];
  const project = (id: string, label: string): RuCommand => ({ id, label, icon: ruFolder, actions: linkActions(label), run: () => say(label) });
  const themes: [RuThemeMode, string, typeof ruSun][] = [
    ['system', 'System', ruMonitor],
    ['light', 'Light', ruSun],
    ['dark', 'Dark', ruMoon],
  ];

  return [
    { id: 'new-issue', label: 'New issue', icon: ruSquarePen, group: 'Actions', shortcut: 'mod+shift+o', keywords: ['create', 'task'], run: () => say('New issue') },
    { id: 'new-project', label: 'New project', icon: ruFolderPlus, group: 'Actions', run: () => say('New project') },
    {
      id: 'invite',
      label: 'Invite people',
      icon: ruUserPlus,
      group: 'Actions',
      keywords: ['member', 'team'],
      actions: [{ id: 'invite-link', label: 'Copy invite link', icon: ruLink, shortcut: 'mod+shift+c', run: () => say('Copied invite link') }],
      run: () => say('Invite people'),
    },
    { id: 'inbox', label: 'Inbox', icon: ruInbox, group: 'Go to', hint: '3', actions: linkActions('Inbox'), run: () => say('Inbox') },
    { id: 'my-issues', label: 'My issues', icon: ruListChecks, group: 'Go to', actions: linkActions('My issues'), run: () => say('My issues') },
    {
      id: 'projects',
      label: 'Projects',
      icon: ruFolder,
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
      icon: ruSettings,
      group: 'Go to',
      shortcut: 'mod+,',
      placeholder: 'Search settings',
      children: [
        { id: 's-account', label: 'Account', icon: ruUser, run: () => say('Account') },
        { id: 's-notifications', label: 'Notifications', icon: ruBell, run: () => say('Notifications') },
        { id: 's-billing', label: 'Billing', icon: ruCreditCard, keywords: ['plan', 'invoice'], run: () => say('Billing') },
      ],
    },
    {
      id: 'theme',
      label: 'Change theme',
      icon: ruPalette,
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
      icon: ruTimer,
      group: 'Preferences',
      keywords: ['animation', 'reduce'],
      placeholder: 'Pick a speed',
      children: RU_SPEEDS.map((s, i) => ({ id: `speed-${i}`, label: s.name, hint: `×${s.factor}`, run: () => motion.setSpeed(i) })),
    },
  ];
}
