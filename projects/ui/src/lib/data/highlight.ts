/*
 * A tiny syntax highlighter for the code block and the diff view. Regex rules per language, no
 * dependencies. Output is plain tokens, rendered as text spans, so code is never parsed as HTML.
 */

export type RubyCodeLang = 'ts' | 'html' | 'scss' | 'json' | 'bash' | 'text';

/** Token classes; the code styles color each one. */
export type RubyTokenKind =
  | 'comment'
  | 'string'
  | 'keyword'
  | 'number'
  | 'fn'
  | 'type'
  | 'tag'
  | 'attr'
  | 'prop'
  | 'var'
  | 'punct';

export interface RubyToken {
  readonly text: string;
  /** Empty for plain text. */
  readonly kind: RubyTokenKind | '';
}

type Rule = readonly [RegExp, RubyTokenKind];

const words = (list: string) => new RegExp(`\\b(?:${list.split(' ').join('|')})\\b`);

const STRING = /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/;
const C_COMMENT = /\/\/.*|\/\*[\s\S]*?(?:\*\/|(?![\s\S]))/;

const RULES: Record<Exclude<RubyCodeLang, 'text'>, readonly Rule[]> = {
  ts: [
    [C_COMMENT, 'comment'],
    [/`(?:\\.|[^`\\])*`/, 'string'],
    [STRING, 'string'],
    [/@[A-Za-z]\w*/, 'fn'],
    [
      words(
        'import export from as default const let var function return if else for of in while do switch case break continue new class extends implements interface type enum readonly private protected public static async await yield throw try catch finally typeof instanceof keyof void this super null undefined true false',
      ),
      'keyword',
    ],
    [/\b(?:0x[\da-fA-F]+|\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?n?)\b/, 'number'],
    [/\b[A-Z][\w$]*/, 'type'],
    [/(?<![\w$])[A-Za-z_$][\w$]*(?=\s*\()/, 'fn'],
    [/[{}()[\];,.<>=!?:+\-*/&|]+/, 'punct'],
  ],
  html: [
    [/<!--[\s\S]*?(?:-->|(?![\s\S]))/, 'comment'],
    [/<\/?[A-Za-z][\w:-]*|\/?>/, 'tag'],
    [/(?<![\w:@.[\]()*#-])[\w:@.[\]()*#-]+(?==)/, 'attr'],
    [STRING, 'string'],
    [/\{\{|\}\}|@(?:if|for|else|switch|case)\b/, 'keyword'],
  ],
  scss: [
    [C_COMMENT, 'comment'],
    [STRING, 'string'],
    [/@[\w-]+/, 'keyword'],
    [/\$[\w-]+|--[\w-]+/, 'var'],
    [/#[\da-fA-F]{3,8}\b/, 'number'],
    [/(?<![\w-])[\w-]+(?=:\s)/, 'prop'],
    [/(?<![\w-])[\w-]+(?=\()/, 'fn'],
    [/-?(?:\d*\.)?\d+(?:px|em|rem|%|ms|s|deg|fr|vh|vw)?/, 'number'],
    [/[.&][\w-]+|::?[\w-]+/, 'tag'],
    [/[{}();:,]/, 'punct'],
  ],
  json: [
    [/"(?:\\.|[^"\\])*"(?=\s*:)/, 'prop'],
    [/"(?:\\.|[^"\\])*"/, 'string'],
    [words('true false null'), 'keyword'],
    [/-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/, 'number'],
    [/[{}[\],:]/, 'punct'],
  ],
  bash: [
    [/(?<=^|\s)#.*/, 'comment'],
    [STRING, 'string'],
    [/\$\{?\w+\}?/, 'var'],
    [
      words('if then else elif fi for while do done case esac function export local in return'),
      'keyword',
    ],
    [/(?=[\w./-])(?<=^\s*|[|;&]\s*)[\w./-]+/, 'fn'],
    [/(?<=\s)--?[\w-]+/, 'attr'],
    [/\b\d+\b/, 'number'],
    [/[|&;<>]+/, 'punct'],
  ],
};

/** The alternatives keep rule priority at a shared start position. Search skips plain text
 * in the regex engine, instead of calling every rule from JavaScript at each character. */
const compiled = new Map<Exclude<RubyCodeLang, 'text'>, RegExp>();
function matcherFor(lang: Exclude<RubyCodeLang, 'text'>): RegExp {
  let matcher = compiled.get(lang);
  if (!matcher) {
    matcher = new RegExp(RULES[lang].map(([re]) => `(${re.source})`).join('|'), 'gm');
    compiled.set(lang, matcher);
  }
  matcher.lastIndex = 0;
  return matcher;
}

function oversized(code: string): boolean {
  return code.length > 65536 || code.split('\n').some((line) => line.length > 4096);
}

/** @internal A multiline token can keep going after the last completed line. */
export function canReusePrefix(code: string, lang: RubyCodeLang, start: number): boolean {
  if (oversized(code)) {
    return false;
  }
  const prefix = code.slice(0, start);
  if (lang === 'html') {
    return !prefix.includes('<!--');
  }
  if (lang === 'ts' || lang === 'scss') {
    return !prefix.includes('/*') && !prefix.includes('`');
  }
  return lang === 'text';
}

/** Splits code into tokens, scanning left to right; the first rule that matches wins. */
function tokenize(code: string, lang: RubyCodeLang): RubyToken[] {
  // Bound work on generated files and on incomplete input while an answer streams.
  if (lang === 'text' || !Object.hasOwn(RULES, lang) || oversized(code)) {
    return [{ text: code, kind: '' }];
  }
  const matcher = matcherFor(lang);
  const rules = RULES[lang];
  const out: RubyToken[] = [];
  let end = 0;
  let hit: RegExpExecArray | null;
  while ((hit = matcher.exec(code))) {
    if (hit.index > end) {
      out.push({ text: code.slice(end, hit.index), kind: '' });
    }
    // The rules contain no capturing groups of their own.
    for (let i = 0; i < rules.length; i++) {
      if (hit.at(i + 1) !== undefined) {
        out.push({ text: hit[0], kind: rules[i][1] });
        break;
      }
    }
    end = matcher.lastIndex;
  }
  if (end < code.length) {
    out.push({ text: code.slice(end), kind: '' });
  }
  return out;
}

/** Highlights code and splits it into lines; tokens that span lines (block comments) are split too. */
export function highlightLines(code: string, lang: RubyCodeLang): RubyToken[][] {
  return tokenize(code, lang).reduce<RubyToken[][]>(
    (lines, token) => {
      token.text.split('\n').forEach((part, i) => {
        if (i > 0) {
          lines.push([]);
        }
        if (part !== '') {
          lines[lines.length - 1].push({ text: part, kind: token.kind });
        }
      });
      return lines;
    },
    [[]],
  );
}
