import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { RubyStreamingText, type RubyStreamLinkClick } from './streaming-text';
import { fixtureHost } from '../../fixture-host';

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function render(text: string, streaming = true) {
  const fixture = TestBed.createComponent(RubyStreamingText);
  fixture.componentRef.setInput('streaming', streaming);
  fixture.componentRef.setInput('text', text);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const update = (next: string, on = streaming) => {
    fixture.componentRef.setInput('text', next);
    fixture.componentRef.setInput('streaming', on);
    fixture.detectChanges();
  };
  const word = (text: string) =>
    [...host.querySelectorAll('.ruby-w')].find((w) => w.textContent === text);
  /** Rendered text with spaces collapsed, the way the browser draws it. */
  const shown = () => host.textContent.replace(/\s+/g, ' ').trim();
  return { fixture, host, update, word, shown };
}

it('keeps a streaming link inert until it completes, without replacing its words', () => {
  const { host, update, word } = render('Read [the guide');
  const link = host.querySelector('a.ruby-stream-link');
  const guide = word('guide');
  expect(link?.hasAttribute('href')).toBe(false);
  expect(host.textContent).not.toContain('[');

  update('Read [the guide](https://ruby.dev/gu');
  expect(link?.hasAttribute('href')).toBe(false);
  expect(host.textContent).not.toContain('ruby.dev');

  update('Read [the guide](https://ruby.dev/guide) today');
  expect(host.querySelector('a.ruby-stream-link')).toBe(link);
  expect(word('guide')).toBe(guide);
  expect(link?.getAttribute('href')).toBe('https://ruby.dev/guide');
  expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
  expect(link?.textContent.replace(/\s+/g, ' ').trim()).toBe('the guide');
});

it('never puts a refused target on a link', () => {
  const { host } = render('[run](javascript:alert(1)) [file](data:text/html,x) [ok](/docs)', false);
  const links = [...host.querySelectorAll('a.ruby-stream-link')];
  expect(links.map((a) => a.getAttribute('href'))).toEqual([null, null, '/docs']);
  expect(links[2].hasAttribute('rel')).toBe(false);
  expect(host.innerHTML).not.toContain('javascript:');
});

it('opens http(s) links in any letter case without an opener or referrer', () => {
  const { host } = render(
    '[a](HTTPS://ruby.dev) [b](Http://ruby.dev/b) [c](mailto:hi@ruby.dev)',
    false,
  );
  const links = [...host.querySelectorAll('a.ruby-stream-link')];
  expect(links.map((a) => a.getAttribute('rel'))).toEqual([
    'noopener noreferrer',
    'noopener noreferrer',
    null,
  ]);
});

it('shows an unfinished link as its source text once the stream ends', () => {
  const { host, update, shown } = render('See [the guide](/do');
  update('See [the guide](/do', false);
  expect(host.querySelector('a')).toBeNull();
  expect(shown()).toBe('See [the guide](/do');
});

it('reports link clicks so the app can route them', () => {
  const { fixture, host } = render('Go [home](/home) or [away](javascript:x)', false);
  const clicks: RubyStreamLinkClick[] = [];
  fixture.componentInstance.linkClick.subscribe((click) => {
    click.event.preventDefault();
    clicks.push(click);
  });
  const [home, away] = host.querySelectorAll('a.ruby-stream-link');
  home
    .querySelector('.ruby-w')
    ?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  away.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  expect(clicks.map((c) => c.href)).toEqual(['/home']);
  expect(clicks[0].event.defaultPrevented).toBe(true);
});

it('renders italics, quotes and tables with header cells', () => {
  const { host } = render('An *idea*.\n\n> quoted\n\n| Name | Size |\n|---|--:|\n| a | 1 |', false);
  expect(host.querySelector('em')?.textContent.trim()).toBe('idea');
  expect(host.querySelector('blockquote p')?.textContent.trim()).toBe('quoted');
  const heads = [...host.querySelectorAll('th')];
  expect(heads.map((th) => th.getAttribute('scope'))).toEqual(['col', 'col']);
  expect(heads[1].style.textAlign).toBe('right');
  expect([...host.querySelectorAll('td')].map((td) => td.textContent.trim())).toEqual(['a', '1']);
});
