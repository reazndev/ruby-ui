import { always, eventually } from '@antithesishq/bombadil';
import { extract } from '@antithesishq/bombadil/browser';

export * from './common.ts';

const uniqueTab = extract(({ document }) =>
  Array.from(document.querySelectorAll('ruby-tab-list')).every(
    (list) => list.querySelectorAll('[role="tab"][aria-selected="true"]').length <= 1,
  ),
);
export const oneSelectedTab = always(eventually(() => uniqueTab.current).within(1, 'seconds'));
