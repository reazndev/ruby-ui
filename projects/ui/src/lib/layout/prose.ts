import { Directive } from '@angular/core';

/** Typography for article HTML, including headings, links and nested lists. */
@Directive({ selector: '[rubyProse]', host: { class: 'ruby-prose' } })
export class RubyProse {}
