import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RubyBreadcrumbs, type RubyCrumb } from './breadcrumbs';
import { fixtureHost } from '../../../fixture-host';
import { RubyMotion } from '../../foundations/motion/motion';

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
});
