import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RubyCollapsibleImports, RubyIcon, RubyLayer, RubyShape, rubyChevronDown } from '@reazndev/ruby-ui';

export interface DocMember {
  name: string;
  type: string;
  defaultValue?: string;
  description?: string;
  required?: boolean;
  kind: 'input' | 'model' | 'output';
}

export interface DocApiGroup {
  selector: string;
  members: readonly DocMember[];
}

@Component({
  selector: 'sc-doc-api',
  imports: [RubyCollapsibleImports, RubyIcon, RubyLayer, RubyShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="groups">
      @for (group of groups(); track group.selector) {
        <section class="group" [attr.aria-label]="group.selector + ' API'">
          <h3><code>{{ group.selector }}</code></h3>
          <div class="reference" rubyShape rubyLayer="-1">
            <div class="table-head" aria-hidden="true">
              <span>Property</span>
              <span>Type</span>
            </div>
            @for (member of group.members; track member.name) {
              <div rubyCollapsible class="member">
                <button rubyCollapsibleTrigger class="member-trigger">
                  <code class="name">{{ member.kind === 'model' ? '[(' + member.name + ')]' : member.kind === 'output' ? '(' + member.name + ')' : member.name }}</code>
                  <code class="type">{{ member.type.includes(' | ') ? 'union' : member.type }}</code>
                  <ruby-icon class="ruby-chevron" [icon]="chevron" aria-hidden="true" />
                </button>
                <ruby-collapsible-content>
                  <div class="details">
                    @if (member.description) {
                      <p>
                        @for (part of member.description.split('\`'); track $index) {
                          @if ($odd) { <code>{{ part }}</code> } @else { {{ part }} }
                        }
                      </p>
                    }
                    <dl>
                      <div><dt>Type</dt><dd><code>{{ member.type }}</code></dd></div>
                      @if (member.defaultValue !== undefined) {
                        <div><dt>Default</dt><dd class="default"><code>{{ member.defaultValue }}</code></dd></div>
                      }
                      @if (member.required) {
                        <div><dt>Required</dt><dd>Yes</dd></div>
                      }
                      <div><dt>Kind</dt><dd>{{ member.kind }}</dd></div>
                    </dl>
                  </div>
                </ruby-collapsible-content>
              </div>
            }
          </div>
        </section>
      }
    </div>
  `,
  styleUrl: './doc-api.scss',
})
export class ScDocApi {
  readonly groups = input.required<readonly DocApiGroup[]>();
  protected readonly chevron = rubyChevronDown;
}
