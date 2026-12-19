import { execFileSync } from 'node:child_process';

import { plan } from '../bombadil/plan.mjs';
const { targets } = plan('changed', process.env.UI_BASE ?? 'HEAD');
const routes = [...new Set(targets.map((t) => t.route).filter(Boolean))];
const smoke = ['button', 'icon-button', 'toggle-button', 'input', 'dialog'];
const selected = routes.length ? routes : smoke;
console.log(
  routes.length ? 'Affected routes' : 'No route mapping. Running the pilot sample.',
  selected,
);
execFileSync('bun', ['run', 'visual:check', ...selected], { stdio: 'inherit' });
