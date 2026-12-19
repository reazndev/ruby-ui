import { CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { expect, it } from 'vitest';

import { RubySortableListImports } from './sortable-list';
import { fixtureHost } from '../../fixture-host';

@Component({
  imports: [CdkDropListGroup, RubySortableListImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div cdkDropListGroup>
      <ruby-sortable-list [(items)]="todo">
        <ng-template
          rubySortableItem
          let-task
          >{{ task }}</ng-template
        >
      </ruby-sortable-list>
      <ruby-sortable-list
        [(items)]="done"
        (transfer)="moved = $event.item"
      >
        <ng-template
          rubySortableItem
          let-task
          >{{ task }}</ng-template
        >
      </ruby-sortable-list>
    </div>
  `,
})
class Board {
  todo = ['Design', 'Build'];
  done: string[] = [];
  moved?: string;
}

it('transfers a card to an empty list at the same index', () => {
  const fixture = TestBed.createComponent(Board);
  fixture.detectChanges();
  const [source, target] = fixture.debugElement.queryAll(By.directive(CdkDropList));
  const list = (element: typeof source) => element.injector.get(CdkDropList);
  expect(list(source).lockAxis).toBeNull();
  target.triggerEventHandler('cdkDropListDropped', {
    previousContainer: list(source),
    container: list(target),
    previousIndex: 0,
    currentIndex: 0,
  });
  expect(fixture.componentInstance.todo).toEqual(['Build']);
  expect(fixture.componentInstance.done).toEqual(['Design']);
  expect(fixture.componentInstance.moved).toBe('Design');
});

it('uses the current position for consecutive key presses before rendering', () => {
  const fixture = TestBed.createComponent(Board);
  fixture.componentInstance.todo = ['Design', 'Build', 'Ship'];
  fixture.detectChanges();
  const grip = fixtureHost(fixture).querySelector<HTMLElement>('.ruby-sortable-grip')!;
  for (let i = 0; i < 2; i++) {
    grip.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
  }
  expect(fixture.componentInstance.todo).toEqual(['Build', 'Ship', 'Design']);
});
