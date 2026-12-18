import { Dir } from '@angular/cdk/bidi';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { RubyStepperImports } from './stepper';

@Component({
  imports: [Dir, RubyStepperImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section [dir]="direction()">
      <ruby-stepper controls="false">
        <ruby-step label="First" />
        <ruby-step label="Second" />
        <ruby-step label="Third" />
      </ruby-stepper>
    </section>
  `,
})
class Wizard {
  readonly direction = signal<'rtl' | 'ltr'>('ltr');
}

it('tracks live direction changes through the CDK Dir wrapper', () => {
  const fixture = TestBed.createComponent(Wizard);
  fixture.detectChanges();
  fixture.componentInstance.direction.set('rtl');
  fixture.detectChanges();
  const steps = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[role="tab"]');
  steps[0].focus();
  steps[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', keyCode: 37, bubbles: true }));
  expect(document.activeElement).toBe(steps[1]);
});
