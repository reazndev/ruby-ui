import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuTree, RuTreeNode, ruFileText, ruImage, ruCode } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

const FILES: RuTreeNode[] = [
  {
    label: 'projects',
    open: true,
    children: [
      {
        label: 'ui',
        open: true,
        children: [
          { label: 'public-api.ts', icon: ruCode, meta: '2 KB' },
          {
            label: 'lib',
            open: true,
            children: [
              { label: 'table.ts', icon: ruCode, meta: '6 KB' },
              { label: 'tree.ts', icon: ruCode, meta: '4 KB' },
              { label: 'code.scss', icon: ruCode, meta: '5 KB' },
            ],
          },
          { label: 'styles', children: [{ label: 'tokens.scss', icon: ruCode }, { label: 'theme.scss', icon: ruCode }] },
        ],
      },
      { label: 'showcase', children: [{ label: 'main.ts', icon: ruCode }, { label: 'logo.png', icon: ruImage }] },
    ],
  },
  { label: 'docs', children: [{ label: 'design.md', icon: ruFileText }, { label: 'motion.md', icon: ruFileText }] },
  { label: 'README.md', icon: ruFileText, meta: '1 KB' },
];

@Component({
  selector: 'sc-data-tree-page',
  imports: [SC_KIT, RuTree],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Tree" lede="Folders open with arrows or a click.">
      <sc-section title="Indent guides">
        <ru-tree class="demo" [nodes]="files" [(selected)]="a" aria-label="Files" />
      </sc-section>
      <sc-section title="Nothing selected, folders closed">
        <ru-tree class="demo" [nodes]="closed" [(selected)]="b" aria-label="Closed files" />
      </sc-section>
    </sc-page>
  `,
  styles: `.demo { width: 100%; max-width: 340px; align-self: flex-start; }`,
})
export class DataTreePage {
  protected readonly files = FILES;
  protected readonly closed = FILES.map(({ open, ...node }) => node);
  protected readonly a = signal<RuTreeNode | null>(FILES[0].children![0].children![1].children![0]);
  protected readonly b = signal<RuTreeNode | null>(null);
}
