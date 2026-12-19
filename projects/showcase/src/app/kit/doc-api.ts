import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { highlightLines, RubyCodeBlock, RubyCodeTokens } from '@reazndev/ruby-ui/data';
import { RubyCollapsibleImports } from '@reazndev/ruby-ui/display';
import { rubyChevronDown, RubyIcon } from '@reazndev/ruby-ui/icons';

export interface DocMember {
  name: string;
  type: string;
  defaultValue?: string;
  description?: string;
  example?: string;
  required?: boolean;
  kind: 'input' | 'model' | 'output';
}

export interface DocApiGroup {
  selector: string;
  members: readonly DocMember[];
}

function formatMember(member: DocMember) {
  let name = member.name;
  if (member.kind === 'model') {
    name = `[(${member.name})]`;
  }
  if (member.kind === 'output') {
    name = `(${member.name})`;
  }
  const type = member.type.replace(/ \| undefined$/, '');
  return {
    ...member,
    label: member.kind === 'input' && member.required !== true ? name + '?' : name,
    summary: type.includes(' | ') ? 'union' : type,
    typeTokens: highlightLines(member.type, 'ts')[0],
    defaultTokens:
      member.defaultValue === undefined ? undefined : highlightLines(member.defaultValue, 'ts')[0],
  };
}

@Component({
  selector: 'sc-doc-api',
  imports: [RubyCodeBlock, RubyCodeTokens, RubyCollapsibleImports, RubyIcon, RubyLayer, RubyShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="groups">
      @for (group of sections(); track group.selector) {
        <section
          class="group"
          [attr.aria-label]="group.selector + ' API'"
        >
          <h3
            ><code>{{ group.selector }}</code></h3
          >
          <div
            class="reference"
            rubyShape
            rubyLayer="-1"
          >
            <div
              class="table-head"
              aria-hidden="true"
            >
              <span>Property</span>
              <span>Type</span>
            </div>
            @for (member of group.members; track member.name) {
              <div
                rubyCollapsible
                class="member"
              >
                <button
                  rubyCollapsibleTrigger
                  class="member-trigger"
                >
                  <code class="name">{{ member.label }}</code>
                  <code>{{ member.summary }}</code>
                  <ruby-icon
                    class="ruby-chevron"
                    [icon]="chevron"
                    aria-hidden="true"
                  />
                </button>
                <ruby-collapsible-content>
                  <ng-template rubyCollapsibleLazy>
                    <div class="details">
                      @if (member.description) {
                        <p>
                          @for (part of member.description.split('\`'); track $index) {
                            @if ($odd) {
                              <code>{{ part }}</code>
                            } @else {
                              {{ part }}
                            }
                          }
                        </p>
                      }
                      @if (member.example) {
                        <ruby-code-block
                          lang="html"
                          [lineNumbers]="false"
                          [code]="member.example"
                        />
                      }
                      <dl>
                        <div
                          ><dt>Type</dt><dd><code [rubyCodeTokens]="member.typeTokens"></code></dd
                        ></div>
                        @if (member.defaultTokens) {
                          <div
                            ><dt>Default</dt
                            ><dd><code [rubyCodeTokens]="member.defaultTokens"></code></dd
                          ></div>
                        }
                        @if (member.required) {
                          <div><dt>Required</dt><dd>Yes</dd></div>
                        }
                        <div
                          ><dt>Kind</dt><dd>{{ member.kind }}</dd></div
                        >
                      </dl>
                    </div>
                  </ng-template>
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
  protected readonly sections = computed(() =>
    this.groups().map((group) => ({
      selector: group.selector,
      members: group.members.map(formatMember),
    })),
  );
  protected readonly chevron = rubyChevronDown;
}
