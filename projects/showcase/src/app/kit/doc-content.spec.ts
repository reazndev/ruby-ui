import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { NavigationEnd, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { copyText, DocContent, INSTALL, STYLES } from './doc-content';

describe('Copy for AI', () => {
  it('includes all the matching guides and both example files without generation metadata', () => {
    const text = copyText(
      'Avatar',
      [
        '---\nname: Avatar\nshowcase: /avatar\n---\n# Avatar\n<!-- api:start (generated) -->\nAPI table\n<!-- api:end -->',
        '# Avatar group\nUse the group for a team.',
      ],
      { html: '<ruby-avatar />', ts: 'export class Example {}' },
    );

    expect(text).toContain(INSTALL);
    expect(text).toContain(STYLES);
    expect(text).toContain('API table');
    expect(text).toContain('Use the group for a team.');
    expect(text).toContain('example.ts\n```ts\nexport class Example {}');
    expect(text).toContain('example.html\n```html\n<ruby-avatar />');
    expect(text).toContain('showcase: /avatar');
    expect(text).not.toContain('<!--');
  });

  it('preserves examples that contain their own code fences when the page has no guide', () => {
    const text = copyText('Chat', [], {
      html: '<ruby-thread />',
      ts: "const message = '```html';",
    });
    expect(text).toContain('````ts');
    expect(text).toContain('<ruby-thread />');
  });

  it('copies the full files shown on screen when a short example also exists', () => {
    const text = copyText('Card', [], {
      html: '<ruby-card>Credits</ruby-card>',
      ts: 'import { RubyCardImports } from "@reazndev/ruby-ui";\nexport class Example {}',
      snippet: '// imports: [RubyCardImports]',
      full: { html: '<ruby-slider label="Width" />', ts: 'export class Playground {}' },
    });
    expect(text).not.toContain('<ruby-card>Credits</ruby-card>');
    expect(text).not.toContain('export class Example');
    expect(text).toContain('ruby-slider');
    expect(text).toContain('Playground');
    expect(text).not.toContain('// imports:');
  });

  it('copies setup instructions alone on the installation page', () => {
    const text = copyText('Installation', []);
    expect(text).toContain(INSTALL);
    expect(text).toContain(STYLES);
    expect(text).not.toContain('example.ts');
  });
});

describe('DocContent index lifetime', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('loads on first use and keeps the index when crossing a page without examples', async () => {
    expect.hasAssertions();
    const events = new Subject<NavigationEnd>();
    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: { events } },
        { provide: Location, useValue: { path: () => '/installation' } },
      ],
    });
    const table = { examples: {} };
    const index = { table, button: { examples: {} } };
    const fetchIndex = vi.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve(index) }),
    );
    vi.stubGlobal('fetch', fetchIndex);
    const docs = TestBed.inject(DocContent);
    const visit = (url: string) => {
      events.next(new NavigationEnd(1, url, url));
      TestBed.tick();
    };
    TestBed.tick();
    expect(fetchIndex).not.toHaveBeenCalled();
    visit('/table');
    await vi.waitFor(() => expect(docs.doc()).toBe(table));
    for (const landing of ['/installation', '/changelog', '/']) {
      visit(landing);
      expect(docs.doc()).toBeUndefined();
      expect(docs.reference.value()).toBe(index);
      visit('/table');
      expect(docs.doc()).toBe(table);
      expect(docs.reference.isLoading()).toBe(false);
    }
    visit('/button');
    expect(docs.doc()).toBe(index.button);
    expect(fetchIndex).toHaveBeenCalledTimes(1);
  });
});
