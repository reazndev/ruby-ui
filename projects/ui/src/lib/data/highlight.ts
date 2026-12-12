/*
 * A tiny syntax highlighter for the code block and the diff view. Regex rules per language, no
 * dependencies. Output is plain tokens, rendered as text spans, so code is never parsed as HTML.
 */

export type RubyCodeLang = 'ts' | 'html' | 'scss' | 'json' | 'bash' | 'text';

/** Token classes; the code styles color each one. */
export type RubyTokenKind = 'comment' | 'string' | 'keyword' | 'number' | 'fn' | 'type' | 'tag' | 'attr' | 'prop' | 'var' | 'punct';

export interface RubyToken {
  readonly text: string;
  /** Empty for plain text. */
  readonly kind: RubyTokenKind | '';
}

type Rule = readonly [RegExp, RubyTokenKind];

const words = (list: string) => new RegExp(`\\b(?:${list.split(' ').join('|')})\\b`);

const STRING = /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/;
const C_COMMENT = /\/\/.*|\/\*[\s\S]*?\*\//;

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
    [/[A-Za-z_$][\w$]*(?=\s*\()/, 'fn'],
    [/[{}()[\];,.<>=!?:+\-*/&|]+/, 'punct'],
  ],
  html: [
    [/<!--[\s\S]*?-->/, 'comment'],
    [/<\/?[A-Za-z][\w:-]*|\/?>/, 'tag'],
    [/[\w:@.[\]()*#-]+(?==)/, 'attr'],
    [STRING, 'string'],
    [/\{\{|\}\}|@(?:if|for|else|switch|case)\b/, 'keyword'],
  ],
  scss: [
    [C_COMMENT, 'comment'],
    [STRING, 'string'],
    [/@[\w-]+/, 'keyword'],
    [/\$[\w-]+|--[\w-]+/, 'var'],
    [/#[\da-fA-F]{3,8}\b/, 'number'],
    [/[\w-]+(?=:\s)/, 'prop'],
    [/[\w-]+(?=\()/, 'fn'],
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
    [words('if then else elif fi for while do done case esac function export local in return'), 'keyword'],
    [/(?<=^\s*|[|;&]\s*)[\w./-]+/, 'fn'],
    [/(?<=\s)--?[\w-]+/, 'attr'],
    [/\b\d+\b/, 'number'],
    [/[|&;<>]+/, 'punct'],
  ],
};

/** One sticky regex per rule, compiled once per language. */
const compiled = new Map<RubyCodeLang, readonly (readonly [RegExp, RubyTokenKind])[]>();
function rulesFor(lang: Exclude<RubyCodeLang, 'text'>) {
  if (!compiled.has(lang)) compiled.set(lang, RULES[lang].map(([re, kind]) => [new RegExp(re.source, 'ym'), kind] as const));
  return compiled.get(lang)!;
}

/** The first rule that matches at `i`, or null. */
function matchAt(rules: readonly (readonly [RegExp, RubyTokenKind])[], code: string, i: number): RubyToken | null {
  for (const [re, kind] of rules) {
    re.lastIndex = i;
    const text = re.exec(code)?.[0];
    if (text) return { text, kind };
  }
  return null;
}

/** Splits code into tokens, scanning left to right; the first rule that matches wins. */
function tokenize(code: string, lang: RubyCodeLang): RubyToken[] {
  if (lang === 'text') return [{ text: code, kind: '' }];
  const rules = rulesFor(lang);
  const out: RubyToken[] = [];
  let plain = '';
  let i = 0;
  while (i < code.length) {
    const hit = matchAt(rules, code, i);
    if (!hit) {
      plain += code[i++];
      continue;
    }
    if (plain) out.push({ text: plain, kind: '' });
    plain = '';
    out.push(hit);
    i += hit.text.length;
  }
  if (plain) out.push({ text: plain, kind: '' });
  return out;
}

/** Highlights code and splits it into lines; tokens that span lines (block comments) are split too. */
export function highlightLines(code: string, lang: RubyCodeLang): RubyToken[][] {
  return tokenize(code, lang).reduce<RubyToken[][]>(
    (lines, token) => {
      token.text.split('\n').forEach((part, i) => {
        if (i > 0) lines.push([]);
        if (part) lines[lines.length - 1].push({ text: part, kind: token.kind });
      });
      return lines;
    },
    [[]],
  );
}
