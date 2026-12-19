import { describe, expect, it } from 'vitest';

import { relatedNode, requireElement } from './targets';
import { nonEmpty } from './text';

describe('DOM inputs', () => {
  it('accepts nested SVG targets and preserves the input element', () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    expect(requireElement(svg, Element)).toBe(svg);
    expect(relatedNode(svg)).toBe(svg);
    expect(() => requireElement(svg, HTMLInputElement)).toThrow(TypeError);
  });
  it('treats focus leaving the document as outside the control', () => {
    expect(relatedNode(null)).toBeNull();
    expect(relatedNode(window)).toBeNull();
  });
  it('keeps whitespace and drops empty text', () => {
    expect(nonEmpty(' ')).toBe(' ');
    expect(nonEmpty('')).toBeUndefined();
    expect(nonEmpty(null)).toBeUndefined();
  });
});
