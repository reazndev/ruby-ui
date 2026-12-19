/*
 * Fuzzy ranking for combobox and search lists, ported from cmdk's `command-score.ts`
 * (https://github.com/dip/cmdk), which is based on Superhuman's command-score.
 *
 * MIT License
 *
 * Copyright (c) 2022 Paco Coursey
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software
 * and associated documentation files (the "Software"), to deal in the Software without
 * restriction, including without limitation the rights to use, copy, modify, merge, publish,
 * distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the
 * Software is furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all copies or
 * substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING
 * BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
 * NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
 * DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */

// A continuous match of characters scores 1 in total.
const SCORE_CONTINUE_MATCH = 1;
// A new match at the start of a word scores better than one elsewhere; word jumps across spaces
// score slightly higher than across slashes, brackets, hyphens and the like.
const SCORE_SPACE_WORD_JUMP = 0.9;
const SCORE_NON_SPACE_WORD_JUMP = 0.8;
// Any other match is not ideal but still counts.
const SCORE_CHARACTER_JUMP = 0.17;
// Two transposed letters are penalised heavily: "uc" ranks "ouch" above "curtain".
const SCORE_TRANSPOSITION = 0.1;
// Each skipped character decays the match a little: "bd" ranks "bad" above "bard".
const PENALTY_SKIPPED = 0.999;
// An exact-case match ranks a little higher: "HM" ranks "HTML" above "haml".
const PENALTY_CASE_MISMATCH = 0.9999;
// A longer word than typed ranks a little lower: "html" ranks "html" above "html5".
const PENALTY_NOT_COMPLETE = 0.99;

const IS_GAP_REGEXP = /[\\/_+.#"@[({&]/;
const COUNT_GAPS_REGEXP = /[\\/_+.#"@[({&]/g;
const IS_SPACE_REGEXP = /[\s-]/;
const COUNT_SPACE_REGEXP = /[\s-]/g;

function gapScore(string: string, stringIndex: number, index: number, initial: number): number {
  let score = initial;
  if (index === stringIndex) {
    score *= SCORE_CONTINUE_MATCH;
  } else if (IS_GAP_REGEXP.test(string.charAt(index - 1))) {
    score *= SCORE_NON_SPACE_WORD_JUMP;
    const wordBreaks = string.slice(stringIndex, index - 1).match(COUNT_GAPS_REGEXP);
    if (wordBreaks && stringIndex > 0) {
      score *= Math.pow(PENALTY_SKIPPED, wordBreaks.length);
    }
  } else if (IS_SPACE_REGEXP.test(string.charAt(index - 1))) {
    score *= SCORE_SPACE_WORD_JUMP;
    const spaceBreaks = string.slice(stringIndex, index - 1).match(COUNT_SPACE_REGEXP);
    if (spaceBreaks && stringIndex > 0) {
      score *= Math.pow(PENALTY_SKIPPED, spaceBreaks.length);
    }
  } else {
    score *= SCORE_CHARACTER_JUMP;
    if (stringIndex > 0) {
      score *= Math.pow(PENALTY_SKIPPED, index - stringIndex);
    }
  }
  return score;
}

function commandScoreInner(
  string: string,
  abbreviation: string,
  lowerString: string,
  lowerAbbreviation: string,
  stringIndex: number,
  abbreviationIndex: number,
  memo: Map<string, number>,
): number {
  if (abbreviationIndex === abbreviation.length) {
    return stringIndex === string.length ? SCORE_CONTINUE_MATCH : PENALTY_NOT_COMPLETE;
  }
  const memoKey = `${stringIndex},${abbreviationIndex}`;
  const cached = memo.get(memoKey);
  if (cached !== undefined) {
    return cached;
  }

  const abbreviationChar = lowerAbbreviation.charAt(abbreviationIndex);
  let index = lowerString.indexOf(abbreviationChar, stringIndex);
  let highScore = 0;

  while (index >= 0) {
    let score = commandScoreInner(
      string,
      abbreviation,
      lowerString,
      lowerAbbreviation,
      index + 1,
      abbreviationIndex + 1,
      memo,
    );
    if (score > highScore) {
      score = gapScore(string, stringIndex, index, score);
      if (string.charAt(index) !== abbreviation.charAt(abbreviationIndex)) {
        score *= PENALTY_CASE_MISMATCH;
      }
    }

    if (
      (score < SCORE_TRANSPOSITION &&
        lowerString.charAt(index - 1) === lowerAbbreviation.charAt(abbreviationIndex + 1)) ||
      (lowerAbbreviation.charAt(abbreviationIndex + 1) ===
        lowerAbbreviation.charAt(abbreviationIndex) &&
        lowerString.charAt(index - 1) !== lowerAbbreviation.charAt(abbreviationIndex))
    ) {
      const transposed = commandScoreInner(
        string,
        abbreviation,
        lowerString,
        lowerAbbreviation,
        index + 1,
        abbreviationIndex + 2,
        memo,
      );
      if (transposed * SCORE_TRANSPOSITION > score) {
        score = transposed * SCORE_TRANSPOSITION;
      }
    }

    highScore = Math.max(highScore, score);
    index = lowerString.indexOf(abbreviationChar, index + 1);
  }

  memo.set(memoKey, highScore);
  return highScore;
}

// Every kind of space matches every other.
const formatInput = (value: string) => value.toLowerCase().replace(COUNT_SPACE_REGEXP, ' ');

/**
 * How well `abbreviation` (what the user typed) matches `string`, from 0 (no match) to 1 (exact).
 * `aliases` are extra words that also match, e.g. keywords that are not in the label.
 */
export function commandScore(
  string: string,
  abbreviation: string,
  aliases: readonly string[] = [],
): number {
  const full = aliases.length > 0 ? `${string} ${aliases.join(' ')}` : string;
  const text = formatInput(full);
  const query = formatInput(abbreviation);
  // Repeated letters can make the recursive scorer try every pair of positions per query letter.
  if (text.length > 128 || query.length > 32 || text.length * query.length > 1024) {
    if (text === query) {
      return 1;
    }
    if (text.startsWith(query)) {
      return PENALTY_NOT_COMPLETE;
    }
    if (text.includes(query)) {
      return SCORE_SPACE_WORD_JUMP;
    }
    let cursor = 0;
    for (const char of query) {
      const at = text.indexOf(char, cursor);
      if (at < 0) {
        return 0;
      }
      cursor = at + char.length;
    }
    return SCORE_CHARACTER_JUMP;
  }
  return commandScoreInner(full, abbreviation, text, query, 0, 0, new Map());
}
