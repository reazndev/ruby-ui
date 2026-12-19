import { Directive, inject, TemplateRef } from '@angular/core';

/** The panel content of a nav item: `<ng-template rubyNavContent>…</ng-template>`. */
@Directive({ selector: 'ng-template[rubyNavContent]' })
export class RubyNavContent {
  readonly template = inject(TemplateRef);
}
