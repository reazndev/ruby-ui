import { always, eventually } from '@antithesishq/bombadil';
import { extract } from '@antithesishq/bombadil/browser';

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

const uniqueTab = extract(({ document }) =>
  Array.from(document.querySelectorAll('ruby-tab-list')).every(
    (list) => list.querySelectorAll('[role="tab"][aria-selected="true"]').length <= 1,
  ),
);
export const oneSelectedTab = always(eventually(() => uniqueTab.current).within(1, 'seconds'));
