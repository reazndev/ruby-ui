const { chain, SchematicsException } = require('@angular-devkit/schematics');
const {
  addDependency,
  addRootProvider,
  ExistingBehavior,
  readWorkspace,
  writeWorkspace,
} = require('@schematics/angular/utility');

const { name, peerDependencies } = require('../package.json');

exports.setup =
  ({ project } = {}) =>
  async (tree) => {
    const workspace = await readWorkspace(tree);
    const { build, selected, src } = application(workspace, project);
    const styles = (build.styles ??= []);
    const entry = (style) => (typeof style === 'string' ? style : style.input);
    const includesRuby = (path) =>
      path &&
      tree.exists(path) &&
      /@use\s+['"]@reazndev\/ruby-ui\/styles\/ruby['"]/.test(tree.readText(path));
    if (!styles.some((style) => includesRuby(entry(style)))) {
      const path = src + '/ruby-ui.scss';
      if (!tree.exists(path)) {
        tree.create(path, "@use '@reazndev/ruby-ui/styles/ruby';\n");
      } else if (!includesRuby(path)) {
        throw new SchematicsException(
          path + ' already exists. Add the Ruby UI @use line there first.',
        );
      }
      if (!styles.some((style) => entry(style) === path)) {
        styles.unshift(path);
      }
      await writeWorkspace(tree, workspace);
    }
    const rules = ['@angular/cdk', 'ng-primitives'].map((dep) =>
      addDependency(dep, peerDependencies[dep], { existing: ExistingBehavior.Skip }),
    );
    const files = [build.browser ?? build.main, src + '/app/app.config.ts'];
    if (
      !files.some(
        (file) =>
          typeof file === 'string' &&
          tree.exists(file) &&
          /\bprovideRuby\s*\(/.test(tree.readText(file)),
      )
    ) {
      rules.push(
        addRootProvider(selected, ({ code, external }) => code`${external('provideRuby', name)}()`),
      );
    }
    return chain(rules);
  };

function application(workspace, project) {
  const apps = [...workspace.projects].filter(
    ([, app]) => app.extensions.projectType === 'application',
  );
  const selected = project ?? (apps.length === 1 ? apps[0][0] : undefined);
  const app = apps.find(([key]) => key === selected)?.[1];
  const build = app?.targets.get('build')?.options;
  if (!build) {
    throw new SchematicsException('Specify an application with --project.');
  }
  const src = app.sourceRoot ?? [app.root, 'src'].filter(Boolean).join('/');
  return { build, selected, src };
}
