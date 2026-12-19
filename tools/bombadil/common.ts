import { actions, extract, weighted } from '@antithesishq/bombadil/browser';
import { clicks, inputs, scroll, waitOnce } from '@antithesishq/bombadil/browser/defaults/actions';
import {
  noConsoleErrors,
  noHttpErrorCodes,
  noUncaughtExceptions,
  noUnhandledPromiseRejections,
} from '@antithesishq/bombadil/browser/defaults/properties';

export { noConsoleErrors, noHttpErrorCodes, noUncaughtExceptions, noUnhandledPromiseRejections };

// Keep the sidebar and documentation links out of component runs. Portals mount outside sc-page.
const targets = extract(({ document, window }) => {
  const section = window.location.hash.slice(1);
  // Scrolled examples can sit behind the sticky showcase header. Portals stay above it.
  const headerBottom = document.querySelector('header.bar')?.getBoundingClientRect().bottom ?? 0;
  return Array.from(
    document.querySelectorAll(
      'sc-doc-example .preview, sc-version .stage, [role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"], [popover], .ruby-dialog-scrim',
    ),
  )
    .filter(
      (el) =>
        section === '' ||
        !el.matches('.preview, .stage') ||
        el.closest('sc-section')?.id === section,
    )
    .map((el) => {
      const { left, top, right, bottom } = el.getBoundingClientRect();
      const visibleTop = el.matches('.preview, .stage') ? Math.max(top, headerBottom) : top;
      return { left, top: visibleTop, right, bottom };
    });
});

// Store observations in the trace even when all properties pass.
const demoStates = extract(({ document, window }) => {
  const section = window.location.hash.slice(1);
  const focused = document.activeElement?.closest(
    'sc-doc-example .preview, sc-version .stage, [role="dialog"], [role="menu"], [role="listbox"]',
  );
  const states = [];
  if (
    focused &&
    (section === '' ||
      !focused.matches('.preview, .stage') ||
      focused.closest('sc-section')?.id === section)
  ) {
    states.push('focus');
  }
  if (document.querySelector('ruby-dialog, ruby-drawer, [role="menu"], [role="listbox"]')) {
    states.push('open');
  }
  if (document.querySelector('[role="option"][aria-selected="true"]')) {
    states.push('selection');
  }
  return states;
});

const demos = clicks.filter((action) => {
  if (typeof action === 'string' || !('Click' in action)) {
    return false;
  }
  const {
    point: { x, y },
    fingerprint,
  } = action.Click;
  if (
    fingerprint.accessibleName === 'Stage background' ||
    (fingerprint.href ?? '') !== '' ||
    typeof x !== 'number' ||
    typeof y !== 'number'
  ) {
    return false;
  }
  return targets.current.some(
    (box) => x >= box.left && x <= box.right && y >= box.top && y <= box.bottom,
  );
});

const keys = actions(() => {
  const codes = demoStates.current.includes('open')
    ? [27, 27, 9, 13, 38, 40, 37, 39, 32]
    : [27, 9, 13, 38, 40, 37, 39, 32];
  return codes.map((code) => ({ PressKey: { code } }));
});
export const explore = weighted([
  [10, demos],
  [4, keys],
  [2, inputs],
  [2, scroll],
  [1, waitOnce],
]);
