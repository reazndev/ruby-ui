import { CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { expect, it } from 'vitest';
import { RubySortableList } from './sortable-list';

@Component({
  imports: [CdkDropListGroup, RubySortableList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div cdkDropListGroup>
      <ruby-sortable-list [(items)]="todo" />
      <ruby-sortable-list [(items)]="done" (transfer)="moved = $event.item" />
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
    previousContainer: list(source), container: list(target), previousIndex: 0, currentIndex: 0,
  });
  expect(fixture.componentInstance.todo).toEqual(['Build']);
  expect(fixture.componentInstance.done).toEqual(['Design']);
  expect(fixture.componentInstance.moved).toBe('Design');
});
