import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import {
  RubyProjectBody,
  RubyProjectCover,
  type RubyProjectFilter,
  RubyProjectGrid,
  RubyProjectMeta,
  RubyProjectTitle,
} from './project-grid';
import { fixtureHost } from '../../fixture-host';

const work = [
  { title: 'Dunes', meta: 'Study', cover: 'a.jpg', tags: ['Pixel', 'Motion'] },
  { title: 'Orb', meta: 'Brand', cover: 'b.jpg', tags: ['Pixel'] },
  { title: 'Tide', meta: 'App', cover: 'c.jpg', tags: ['Motion'] },
];

const allPicked: RubyProjectFilter = (project, picked) =>
  picked.every((t) => project.tags.includes(t));

@Component({
  imports: [RubyProjectGrid],
  template: `
    <ruby-project-grid
      look="covers"
      [projects]="work"
      [picked]="picked()"
      [filterWith]="filter()"
    />
  `,
})
class GridHost {
  readonly work = work;
  readonly picked = signal<string[]>([]);
  readonly filter = signal<RubyProjectFilter>((p, picked) =>
    p.tags.some((t) => picked.includes(t)),
  );
}

describe('Project grid filter', () => {
  it('keeps projects with any picked tag, or applies filterWith', async () => {
    const fixture = TestBed.createComponent(GridHost);
    fixture.detectChanges();
    const host = fixtureHost(fixture);
    const titles = () =>
      [...host.querySelectorAll('.ruby-pg-grid > .ruby-morph-dialog:not([aria-hidden])')].map(
        (card) => card.querySelector('.ruby-md-card .ruby-md-title')?.textContent,
      );
    expect(titles()).toEqual(['Dunes', 'Orb', 'Tide']);

    fixture.componentInstance.picked.set(['Pixel', 'Motion']);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(titles()).toEqual(['Dunes', 'Orb', 'Tide']);

    fixture.componentInstance.filter.set(allPicked);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(titles()).toEqual(['Dunes']);
  });
});

@Component({
  imports: [RubyProjectGrid, RubyProjectBody, RubyProjectCover, RubyProjectMeta, RubyProjectTitle],
  template: `
    <ruby-project-grid
      look="covers"
      [projects]="work"
      [filters]="false"
    >
      <ng-template
        rubyProjectCover
        let-project
        ><i class="cover">{{ project.cover }}</i></ng-template
      >
      <ng-template
        rubyProjectTitle
        let-project
        ><b class="title">{{ project.title }}!</b></ng-template
      >
      <ng-template
        rubyProjectMeta
        let-project
        ><em class="meta">{{ project.tags.length }} tags</em></ng-template
      >
      <ng-template
        rubyProjectBody
        let-project
        ><p class="body">{{ project.title }} body</p></ng-template
      >
    </ruby-project-grid>
  `,
})
class TemplateHost {
  readonly work = work.slice(0, 1);
}

describe('Project grid templates', () => {
  it('stamps the cover, title and meta on the card and in the open dialog', async () => {
    const fixture = TestBed.createComponent(TemplateHost);
    fixture.detectChanges();
    const card = fixtureHost(fixture).querySelector<HTMLButtonElement>('.ruby-md-card')!;
    expect(card.querySelector('img')).toBeNull();
    expect(card.querySelector('.ruby-md-cover[aria-hidden="true"] .cover')?.textContent).toBe(
      'a.jpg',
    );
    expect(card.querySelector('.ruby-md-title .title')?.textContent).toBe('Dunes!');
    expect(card.querySelector('.ruby-md-meta .meta')?.textContent).toBe('2 tags');

    card.click();
    fixture.detectChanges();
    await fixture.whenStable();
    const shell = document.querySelector('.ruby-md-shell')!;
    expect(shell.querySelector('.ruby-md-cover.ruby-md-fly .cover')?.textContent).toBe('a.jpg');
    const heading = shell.querySelector('h2.ruby-md-title')!;
    expect(heading.textContent).toBe('Dunes!');
    expect(shell.getAttribute('aria-labelledby')).toBe(heading.id);
    expect(shell.querySelector('.ruby-md-meta .meta')?.textContent).toBe('2 tags');
    expect(shell.querySelector('.ruby-md-body .body')?.textContent).toBe('Dunes body');
  });

  it('keeps the image, title and meta text without templates', () => {
    const fixture = TestBed.createComponent(GridHost);
    fixture.detectChanges();
    const card = fixtureHost(fixture).querySelector('.ruby-md-card')!;
    expect(card.querySelector('img.ruby-md-cover')?.getAttribute('src')).toBe('a.jpg');
    expect(card.querySelector('.ruby-md-title')?.textContent).toBe('Dunes');
    expect(card.querySelector('.ruby-md-meta')?.textContent).toBe('Study');
  });
});
