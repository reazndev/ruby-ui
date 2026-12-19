import { commandScore } from '../../foundations/command-score';

// Common names for the same destination. Keep app-specific terms on the item's keywords.
const concepts = [
  ['home', 'overview', 'dashboard'],
  ['settings', 'preferences', 'configuration'],
  ['account', 'profile', 'personal details'],
  ['team', 'members', 'people', 'users'],
  ['billing', 'invoice', 'invoices', 'payment', 'payments', 'receipts'],
  ['pricing', 'plans', 'subscription', 'cost'],
  ['inbox', 'mail', 'email'],
  ['chat', 'messages', 'conversation'],
  ['calendar', 'schedule', 'events'],
  ['picker', 'choose', 'pick', 'chooser'],
  ['help', 'support', 'faq'],
  ['sign in', 'log in', 'login', 'authentication'],
  ['sign up', 'signup', 'register', 'registration'],
  ['sign out', 'log out', 'logout'],
  ['installation', 'install', 'setup', 'getting started', 'npm'],
  ['changelog', 'release notes', 'updates'],
  ['colors', 'colours', 'palette'],
  ['theme', 'appearance', 'dark mode', 'light mode'],
  ['motion', 'animation', 'animations'],
  ['avatar', 'profile photo', 'profile picture'],
  ['autocomplete', 'auto complete', 'typeahead', 'type ahead', 'autosuggest', 'input suggestions'],
  ['select', 'dropdown', 'drop down'],
  ['combobox', 'combo box', 'searchable select', 'searchable dropdown'],
  ['multi select', 'multiselect', 'multiple selection'],
  ['switch', 'toggle', 'on off'],
  ['slider', 'range input', 'range control'],
  ['otp', 'verification code', 'one time password', '2fa'],
  ['file upload', 'upload files', 'dropzone', 'drag and drop'],
  ['dialog', 'modal', 'popup', 'pop up'],
  ['drawer', 'sheet', 'side panel'],
  ['toast', 'notification', 'notifications', 'snackbar'],
  ['tooltip', 'hint', 'help text'],
  ['spinner', 'loader', 'loading', 'loading indicator'],
  ['badge', 'pill', 'status label'],
  ['chip', 'tag'],
  ['kbd', 'keyboard shortcut', 'hotkey'],
  ['command menu', 'command palette', 'cmd k'],
  ['sidebar', 'side navigation', 'sidenav'],
  ['table of contents', 'toc', 'outline'],
  ['chart', 'charts', 'graph', 'graphs'],
];

function normalize(text: string): string {
  return text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function alternatives(term: string): readonly string[] {
  return concepts.find((group) => group.includes(term)) ?? [term];
}

function fuzzyScore(title: string, q: string): number {
  // Allow omissions and transposed letters, but avoid scattered one-letter matches.
  if (q.length < 4) {
    return 0;
  }
  const score = commandScore(title, q);
  return score >= 0.09 ? score : 0;
}

/**
 * Build one scorer per query for a sidebar or a list that shares its search.
 * A score of zero hides the item. Higher scores come first, with exact labels ahead of related terms.
 */
export function sidebarSearch(query: string) {
  const q = normalize(query);
  if (q === '') {
    const score = query.trim() === '' ? 1 : 0;
    return (_label: string, _keywords?: readonly string[], _sections?: readonly string[]): number =>
      score;
  }
  const terms = q
    .split(' ')
    .filter((term) => !/^(a|an|the|how|can|do|i|my|to|for|with|show|me)$/.test(term));
  const phrases = alternatives(terms.join(' '));
  const words = terms.map(alternatives);

  return (
    label: string,
    keywords: readonly string[] = [],
    sections: readonly string[] = [],
  ): number => {
    const title = normalize(label);
    if (title === q) {
      return 8;
    }
    if (title.startsWith(q)) {
      return 7;
    }
    if (title.includes(q)) {
      return 6;
    }
    const aliases = keywords.map(normalize);
    if (aliases.some((alias) => alias.includes(q))) {
      return 5;
    }

    // Match concepts at word boundaries so "mail" never expands "mailing list".
    const text = ' ' + [title, ...aliases].join(' ') + ' ';
    const contains = (term: string) => text.includes(' ' + term + ' ');
    if (terms.length > 0 && phrases.some(contains)) {
      return 4;
    }
    const groups = sections.map(normalize);
    if (groups.some((group) => group.includes(q))) {
      return 3;
    }
    if (
      words.length > 1 &&
      words.every((group) => group.some((term) => contains(term) || groups.includes(term)))
    ) {
      return 2;
    }

    return fuzzyScore(title, q);
  };
}
