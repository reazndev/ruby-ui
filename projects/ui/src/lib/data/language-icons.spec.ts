import { describe, expect, it } from 'vitest';

import { languageIconFor } from './language-icons';

describe('languageIconFor', () => {
  it('picks the logo from the extension, ignoring case and folders', () => {
    expect(languageIconFor('clamp.ts')?.label).toBe('TypeScript');
    expect(languageIconFor('src/Card.SCSS')?.label).toBe('Sass');
    expect(languageIconFor('index.d.ts')?.label).toBe('TypeScript');
  });

  it('matches a bare file name', () => {
    expect(languageIconFor('Dockerfile')?.label).toBe('Docker');
  });

  it('keeps black brands on the text color', () => {
    expect(languageIconFor('package.json')?.color).toBeNull();
  });

  it('returns null for unknown types', () => {
    expect(languageIconFor('notes.txt')).toBeNull();
    expect(languageIconFor('Makefile')).toBeNull();
  });
});
