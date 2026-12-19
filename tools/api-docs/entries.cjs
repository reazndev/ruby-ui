// Which package entry point exports each public symbol, read from the exports map in
// projects/ui/package.json: '@reazndev/ruby-ui' for the foundations, '@reazndev/ruby-ui/<folder>'
// for everything else. Generated examples import from the entry this returns.
const fs = require('fs'),
  path = require('path');
const ts = require(path.join(__dirname, '../../node_modules/typescript'));

const ui = path.join(__dirname, '../../projects/ui');
const pkg = JSON.parse(fs.readFileSync(path.join(ui, 'package.json'), 'utf8'));
const entries = Object.entries(pkg.exports)
  .filter(([, file]) => file.endsWith('.ts') && !file.startsWith('./src/components/'))
  .map(([key, file]) => ({
    spec: key === '.' ? pkg.name : `${pkg.name}/${key.slice(2)}`,
    file: path.join(ui, file),
  }));
const program = ts.createProgram(
  entries.map((e) => e.file),
  {
    target: ts.ScriptTarget.ES2022,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    experimentalDecorators: true,
    skipLibCheck: true,
    noEmit: true,
  },
);
const checker = program.getTypeChecker();
const declarations = new Map();
const owner = new Map(
  // Keep the root import for foundations also exported by a component entry point.
  entries.toReversed().flatMap(({ spec, file }) =>
    checker
      .getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(file)))
      .map((s) => {
        const resolved = s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s;
        const source = resolved.valueDeclaration?.getSourceFile();
        if (source && resolved.name === s.name) {
          declarations.set(s.name, source.fileName);
        }
        return [s.name, spec];
      }),
  ),
);

/** The entry point that exports `name`, or the root entry for a name the library does not export. */
const entryOf = (name) => owner.get(name) ?? pkg.name;

module.exports = { declarations, entryOf, owner };
