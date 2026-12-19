import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyTree, type RubyTreeNode } from '@reazndev/ruby-ui/data';
import { rubyCode, rubyFileText, rubyImage } from '@reazndev/ruby-ui/icons';
import { SC_KIT } from '@showcase/kit/kit';

const FILES: RubyTreeNode[] = [
  {
    label: 'projects',
    open: true,
    children: [
      {
        label: 'ui',
        open: true,
        children: [
          { label: 'public-api.ts', icon: rubyCode, meta: '2 KB' },
          {
            label: 'lib',
            open: true,
            children: [
              { label: 'table.ts', icon: rubyCode, meta: '6 KB' },
              { label: 'tree.ts', icon: rubyCode, meta: '4 KB' },
              { label: 'code.scss', icon: rubyCode, meta: '5 KB' },
            ],
          },
          {
            label: 'styles',
            children: [
              { label: 'tokens.scss', icon: rubyCode },
              { label: 'theme.scss', icon: rubyCode },
            ],
          },
        ],
      },
      {
        label: 'showcase',
        children: [
          { label: 'main.ts', icon: rubyCode },
          { label: 'logo.png', icon: rubyImage },
        ],
      },
    ],
  },
  {
    label: 'docs',
    children: [
      { label: 'design.md', icon: rubyFileText },
      { label: 'motion.md', icon: rubyFileText },
    ],
  },
  { label: 'README.md', icon: rubyFileText, meta: '1 KB' },
];

@Component({
  selector: 'sc-data-tree-page',
  imports: [SC_KIT, RubyTree],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Tree"
      lede="Folders open with arrows or a click."
    >
      <sc-section title="Indent guides">
        <ruby-tree
          class="demo"
          [nodes]="files"
          [(selected)]="a"
          aria-label="Files"
        />
      </sc-section>
      <sc-section title="Nothing selected, folders closed">
        <ng-container *rubyLazy>
          <ruby-tree
            class="demo"
            [nodes]="closed"
            [(selected)]="b"
            aria-label="Closed files"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .demo {
      width: 100%;
      max-width: 340px;
      align-self: flex-start;
    }
  `,
})
export class DataTreePage {
  protected readonly files = FILES;
  protected readonly closed = FILES.map((file) => {
    const node = { ...file };
    delete node.open;
    return node;
  });
  protected readonly a = signal<RubyTreeNode | null>(
    FILES[0].children![0].children![1].children![0],
  );
  protected readonly b = signal<RubyTreeNode | null>(null);
}
