// Which package entry point exports each public symbol, read from the exports map in
// projects/ui/package.json: '@reazndev/ruby-ui' for the foundations, '@reazndev/ruby-ui/<folder>'
// for everything else. Generated examples import from the entry this returns.
const fs = require('fs'), path = require('path');
const ts = require(path.join(__dirname, '../../node_modules/typescript'));

const ui = path.join(__dirname, '../../projects/ui');
const pkg = JSON.parse(fs.readFileSync(path.join(ui, 'package.json'), 'utf8'));
const entries = Object.entries(pkg.exports).map(([key, file]) => ({
  spec: key === '.' ? pkg.name : `${pkg.name}/${key.slice(2)}`,
  file: path.join(ui, file),
}));
const program = ts.createProgram(entries.map((e) => e.file), {
  target: ts.ScriptTarget.ES2022,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  experimentalDecorators: true,
  skipLibCheck: true,
  noEmit: true,
});
const checker = program.getTypeChecker();
// A component entry can re-export another entry's host directives for Angular.
// Examples import each directive from the entry where it is defined.
const owner = new Map();
for (const { spec, file } of entries) {
  const entry = checker.getSymbolAtLocation(program.getSourceFile(file));
  for (const symbol of checker.getExportsOfModule(entry)) {
    const declaration = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    const source = declaration.declarations?.[0]?.getSourceFile().fileName;
    if (!owner.has(symbol.name) || (source && path.normalize(source).startsWith(path.dirname(file) + path.sep))) {
      owner.set(symbol.name, spec);
    }
  }
}

/** The entry point that exports `name`, or the root entry for a name the library does not export. */
const entryOf = (name) => owner.get(name) ?? pkg.name;

module.exports = { entryOf };
