import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RubyBreadcrumbs, type RubyCrumb, RubyCrumbTemplate } from './breadcrumbs';
import { fixtureHost } from '../../../fixture-host';
import { provideRubyDefaults } from '../../foundations/config/defaults';
import { RubyMotion } from '../../foundations/motion/motion';
import { rubyChevronRight } from '../../icons/icons';

describe('RubyBreadcrumbs', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        unobserve = vi.fn();
        disconnect = vi.fn();
      },
    );
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(RubyMotion).setSpeed(0);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    sessionStorage.clear();
    document.documentElement.removeAttribute('data-speed');
  });

  function render(items: RubyCrumb[]) {
    const fixture = TestBed.createComponent(RubyBreadcrumbs);
    fixture.componentRef.setInput('items', items);
    fixture.detectChanges();
    return { fixture, host: fixtureHost(fixture) };
  }

  it('renders router commands as links and leaves modified clicks to the browser', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const { host } = render([{ label: 'Projects', link: ['/projects', 4] }, { label: 'Edit' }]);
    const link = host.querySelector('a')!;
    expect(link.getAttribute('href')).toBe('/projects/4');
    link.addEventListener('click', (event) => event.preventDefault(), { once: true });
    link.dispatchEvent(new MouseEvent('click', { ctrlKey: true, cancelable: true }));
    expect(navigate).not.toHaveBeenCalled();
    link.click();
    expect(navigate).toHaveBeenCalledOnce();
  });

  it('keeps keyboard focus on a crumb when it becomes the current page', () => {
    const projects = { label: 'Projects' };
    const { fixture, host } = render([projects, { label: 'Edit' }]);
    fixture.componentInstance.navigate.subscribe((crumb) =>
      fixture.componentRef.setInput('items', [crumb]),
    );
    const button = host.querySelector('button')!;
    button.focus();
    button.click();
    fixture.detectChanges();
    expect(document.activeElement).toBe(host.querySelector('.ruby-crumb-page'));
  });

  it('reads max from the nearest defaults and lets the input win', () => {
    const fixture = TestBed.createComponent(DefaultCrumbs);
    fixture.detectChanges();
    const [shared, own] = fixture.debugElement
      .queryAll(By.directive(RubyBreadcrumbs))
      .map((el) => el.injector.get(RubyBreadcrumbs));
    expect(shared.max()).toBe(3);
    expect(own.max()).toBe(6);
  });

  it('draws a rubyCrumb template inside the trail links, the page and the fold menu', async () => {
    expect.hasAssertions();
    const fixture = TestBed.createComponent(CustomCrumbs);
    fixture.detectChanges();
    const host = fixtureHost(fixture);
    const home = host.querySelector<HTMLAnchorElement>('a.ruby-crumb-link')!;
    expect(home.getAttribute('href')).toBe('/');
    expect(home.querySelector('b')?.textContent).toBe('trail:Home');
    expect(home.querySelector('ruby-icon')).toBeNull();
    // An icon-only template still leaves the crumb its name.
    expect(home.getAttribute('aria-label')).toBe('Home');
    expect(host.querySelector('.ruby-crumb-page b')?.textContent).toBe('page:Edit');
    const more = host.querySelector<HTMLButtonElement>('.ruby-crumb-more')!;
    expect(more.getAttribute('aria-label')).toBe('Show 2 more');
    more.click();
    const items = await vi.waitFor(() => {
      fixture.detectChanges();
      const shown = [...document.querySelectorAll('.ruby-crumb-menu [rubyMenuItem]')];
      expect(shown).toHaveLength(2);
      return shown;
    });
    expect(items.map((item) => item.querySelector('b')?.textContent)).toEqual([
      'menu:Projects',
      'menu:Ruby',
    ]);
    expect(items.map((item) => item.getAttribute('aria-label'))).toEqual(['Projects', 'Ruby']);
  });

  it('names crumbs by their text when no template is set', () => {
    const { host } = render([
      { label: 'Home', href: '/' },
      { label: 'Projects' },
      { label: 'Edit' },
    ]);
    const crumbs = [...host.querySelectorAll('.ruby-crumb-link')];
    expect(crumbs.map((el) => el.getAttribute('aria-label'))).toEqual([null, null, null]);
  });
});

@Component({
  imports: [RubyBreadcrumbs, RubyCrumbTemplate],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-breadcrumbs
      [items]="items()"
      [max]="3"
    >
      <ng-template
        rubyCrumb
        let-crumb
        let-place="place"
        ><b>{{ place }}:{{ crumb.label }}</b></ng-template
      >
    </ruby-breadcrumbs>
  `,
})
class CustomCrumbs {
  readonly items = signal<RubyCrumb[]>([
    { label: 'Home', href: '/', icon: rubyChevronRight },
    { label: 'Projects', href: '/p' },
    { label: 'Ruby', href: '/p/ruby' },
    { label: 'Settings', href: '/p/ruby/settings' },
    { label: 'Edit' },
  ]);
}

@Component({
  imports: [RubyBreadcrumbs],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideRubyDefaults({ breadcrumbs: { max: 3 } })],
  template: `
    <ruby-breadcrumbs [items]="items" />
    <ruby-breadcrumbs
      [items]="items"
      [max]="6"
    />
  `,
})
class DefaultCrumbs {
  readonly items: RubyCrumb[] = [{ label: 'Home' }, { label: 'Edit' }];
}
