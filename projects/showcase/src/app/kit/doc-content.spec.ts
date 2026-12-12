import { describe, expect, it } from 'vitest';
import { copyText, INSTALL, STYLES } from './doc-content';

describe('Copy for AI', () => {
  it('includes all the matching guides and both example files without generation metadata', () => {
    const text = copyText('Avatar', [
      '---\nname: Avatar\nshowcase: /disp-avatar\n---\n# Avatar\n<!-- api:start (generated) -->\nAPI table\n<!-- api:end -->',
      '# Avatar group\nUse the group for a team.',
    ], { html: '<ruby-avatar />', ts: 'export class Example {}' });

    expect(text).toContain(INSTALL);
    expect(text).toContain(STYLES);
    expect(text).toContain('API table');
    expect(text).toContain('Use the group for a team.');
    expect(text).toContain('example.ts\n```ts\nexport class Example {}');
    expect(text).toContain('example.html\n```html\n<ruby-avatar />');
    expect(text).not.toContain('showcase:');
    expect(text).not.toContain('<!--');
  });

  it('preserves examples that contain their own code fences when the page has no guide', () => {
    const text = copyText('Chat', [], { html: '<ruby-thread />', ts: "const message = '```html';" });
    expect(text).toContain('````ts');
    expect(text).toContain('<ruby-thread />');
  });

  it('gives AI the runnable short example without the playground or abbreviated imports', () => {
    const text = copyText('Card', [], {
      html: '<ruby-card>Credits</ruby-card>',
      ts: 'import { RubyCardImports } from "@reazndev/ruby-ui";\nexport class Example {}',
      snippet: '// imports: [RubyCardImports]',
      full: { html: '<ruby-slider label="Width" />', ts: 'export class Playground {}' },
    });
    expect(text).toContain('<ruby-card>Credits</ruby-card>');
    expect(text).toContain('export class Example');
    expect(text).not.toContain('ruby-slider');
    expect(text).not.toContain('Playground');
    expect(text).not.toContain('// imports:');
  });

  it('copies setup instructions alone on the installation page', () => {
    const text = copyText('Installation', []);
    expect(text).toContain(INSTALL);
    expect(text).toContain(STYLES);
    expect(text).not.toContain('example.ts');
  });
});
