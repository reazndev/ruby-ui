import { always, eventually } from '@antithesishq/bombadil';
import { actions, extract, getFingerprint } from '@antithesishq/bombadil/browser';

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

const activeOptions = extract(({ document }) =>
  Array.from(document.querySelectorAll('[role="combobox"][aria-expanded="true"]')).every(
    (field) => {
      const id = field.getAttribute('aria-activedescendant');
      return (
        id === null || id === '' || document.getElementById(id)?.getAttribute('role') === 'option'
      );
    },
  ),
);
export const activeOptionExists = always(
  eventually(() => activeOptions.current).within(1, 'seconds'),
);

const singleChoice = extract(({ document }) =>
  Array.from(
    document.querySelectorAll('[role="listbox"]:not([aria-multiselectable="true"])'),
  ).every((list) => list.querySelectorAll('[role="option"][aria-selected="true"]').length <= 1),
);
export const singleSelection = always(eventually(() => singleChoice.current).within(1, 'seconds'));

// The default click generator skips the custom select host.
const selects = extract(({ document, window }) =>
  Array.from(
    document.querySelectorAll(
      'sc-doc-example ruby-select:not([aria-disabled="true"]):not([data-ruby-open])',
    ),
  ).flatMap((field) => {
    const section = window.location.hash.slice(1);
    if (section !== '' && field.closest('sc-section')?.id !== section) {
      return [];
    }
    const box = field.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    return field.contains(document.elementFromPoint(x, y))
      ? [{ point: { x, y }, fingerprint: getFingerprint(field) }]
      : [];
  }),
);
export const openSelect = actions(() => selects.current.map((Click) => ({ Click })));
