const assert = require('node:assert/strict');
const path = require('node:path');
const { test } = require('node:test');

const { SchematicTestRunner } = require('@angular-devkit/schematics/testing');

test('ng add preserves existing CSS and config on repeated runs', async () => {
  const angular = new SchematicTestRunner(
    '@schematics/angular',
    path.resolve('node_modules/@schematics/angular/collection.json'),
  );
  const workspace = await angular.runSchematic('workspace', {
    name: 'demo',
    newProjectRoot: 'projects',
    version: '22.0.0',
  });
  let tree = await angular.runSchematic(
    'application',
    { name: 'demo', style: 'css', standalone: true },
    workspace,
  );
  const ruby = new SchematicTestRunner(
    'ruby',
    path.resolve(process.env.RUBY_SCHEMATICS ?? 'projects/ui/schematics/collection.json'),
  );
  for (let i = 0; i < 2; i++) {
    tree = await ruby.runSchematic('ng-add', {}, tree);
  }
  const styles = tree.readJson('angular.json').projects.demo.architect.build.options.styles;
  assert.deepEqual(styles, ['projects/demo/src/ruby-ui.scss', 'projects/demo/src/styles.css']);
  assert.match(tree.readText(styles[0]), /@use '@reazndev\/ruby-ui\/styles\/ruby'/);
  assert.equal(
    tree.readText('projects/demo/src/app/app.config.ts').match(/provideRuby\(\)/g)?.length,
    1,
  );
  const deps = tree.readJson('package.json').dependencies;
  for (const dep of ['ng-primitives', '@angular/cdk']) {
    assert.ok(deps[dep]);
  }
});

test('ng add declares its CLI peers without requiring them in browser apps', () => {
  const collection = path.resolve(
    process.env.RUBY_SCHEMATICS ?? 'projects/ui/schematics/collection.json',
  );
  const pkg = require(path.resolve(path.dirname(collection), '../package.json'));
  for (const name of ['@angular-devkit/schematics', '@schematics/angular']) {
    assert.ok(pkg.peerDependencies[name], name);
    assert.equal(pkg.peerDependenciesMeta[name].optional, true);
  }
});
