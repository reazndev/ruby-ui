import { always, eventually } from '@antithesishq/bombadil';
import { actions, extract, registerCustomAction } from '@antithesishq/bombadil/browser';

import {
  explore,
  noConsoleErrors,
  noHttpErrorCodes,
  noUncaughtExceptions,
  noUnhandledPromiseRejections,
} from './common.ts';

export {
  explore,
  noConsoleErrors,
  noHttpErrorCodes,
  noUncaughtExceptions,
  noUnhandledPromiseRejections,
};

const scrimsMatch = extract(
  ({ document }) =>
    document.querySelectorAll('.ruby-dialog-scrim').length ===
    document.querySelectorAll('ruby-dialog').length,
);
export const noStrandedScrim = always(eventually(() => scrimsMatch.current).within(2, 'seconds'));

const focusInside = extract(({ document }) => {
  const modal = Array.from(document.querySelectorAll('ruby-dialog, ruby-drawer')).at(-1);
  return !modal || modal.hasAttribute('data-exit') || modal.contains(document.activeElement);
});
export const modalFocus = always(eventually(() => focusInside.current).within(2, 'seconds'));

const unlocked = extract(
  ({ document }) =>
    !document.documentElement.classList.contains('cdk-global-scrollblock') ||
    !!document.querySelector(
      'ruby-dialog, ruby-drawer, [role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"], [aria-expanded="true"][aria-haspopup]',
    ),
);
export const releaseScroll = always(eventually(() => unlocked.current).within(2, 'seconds'));

// Bombadil's Click action only presses the primary button.
const contextTarget = extract(({ document, window }) => {
  const section = window.location.hash.slice(1);
  const canvas = Array.from(document.querySelectorAll('sc-ovl-context-menu-page .area')).find(
    (el) => section === '' || el.closest('sc-section')?.id === section,
  );
  if (!canvas || document.querySelector('ruby-context-menu')) {
    return null;
  }
  const rect = canvas.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  return document.elementFromPoint(x, y) === canvas ? { x, y } : null;
});

const openContextMenu = registerCustomAction(
  'openContextMenu',
  (document, _, x: number, y: number) => {
    document.elementFromPoint(x, y)?.dispatchEvent(
      new MouseEvent('contextmenu', {
        bubbles: true,
        cancelable: true,
        button: 2,
        clientX: x,
        clientY: y,
      }),
    );
    return Promise.resolve();
  },
);

export const contextMenu = actions(() => {
  const point = contextTarget.current;
  return point ? [openContextMenu(point.x, point.y)] : [];
});
