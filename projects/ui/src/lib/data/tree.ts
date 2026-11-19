import { CdkTreeModule, CdkTree } from '@angular/cdk/tree';
import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  afterNextRender,
  computed,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { RuIcon, RuIconData, ruChevronRight, ruFile, ruFolder, ruFolderOpen } from '../icons';

export interface RuTreeNode {
  readonly label: string;
  /** Leaf icon; folders show an open or closed folder. */
  readonly icon?: RuIconData;
  readonly meta?: string;
  readonly children?: readonly RuTreeNode[];
  /** Starts expanded. */
  readonly open?: boolean;
}

/**
 * - `guides`: a straight indent guide runs down each open folder.
 * - `elbows`: each child hangs off its folder on a rounded elbow connector.
 */
export type RuTreeLook = 'guides' | 'elbows';

const hasChildren = (node: RuTreeNode) => !!node.children?.length;

/**
 * Nested, expandable items on the CDK tree: arrows move, Right and Left open and close, Enter
 * selects, typeahead jumps. Opening animates the height at the global speed.
 *
 *   <ru-tree [nodes]="files" [(selected)]="file" aria-label="Files" />
 */
@Component({
  selector: 'ru-tree',
  imports: [CdkTreeModule, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-tree', '[attr.data-look]': 'look()', '[attr.aria-label]': 'null' },
  template: `
    <cdk-tree #tree [dataSource]="roots()" [childrenAccessor]="childrenOf" [attr.aria-label]="label()">
      <cdk-nested-tree-node
        *cdkTreeNodeDef="let node"
        class="ru-tree-node"
        [isExpandable]="expandable(node)"
        [cdkTreeNodeTypeaheadLabel]="node.label"
        [attr.data-selected]="selected() === node ? '' : null"
        (expandedChange)="setOpen(node, $event)"
        (activation)="pick(node)"
        (click)="$event.stopPropagation()"
      >
        <div class="ru-tree-row" (click)="pick(node)">
          <span class="ru-tree-chevron" aria-hidden="true">
            @if (expandable(node)) {
              <ru-icon [icon]="chevron" />
            }
          </span>
          <ru-icon class="ru-tree-icon" [icon]="iconOf(node)" />
          <span class="ru-tree-label">{{ node.label }}</span>
          @if (node.meta) {
            <span class="ru-tree-meta">{{ node.meta }}</span>
          }
        </div>
        @if (expandable(node)) {
          <div class="ru-tree-group" role="group" [attr.data-open]="isOpen(node) ? '' : null" [attr.inert]="isOpen(node) ? null : ''">
            <div class="ru-tree-group-inner"><ng-container cdkTreeNodeOutlet /></div>
          </div>
        }
      </cdk-nested-tree-node>
    </cdk-tree>
  `,
  styleUrl: './tree.scss',
})
export class RuTree {
  readonly nodes = input.required<readonly RuTreeNode[]>();
  readonly look = input<RuTreeLook>('guides');
  readonly label = input<string>('', { alias: 'aria-label' });
  readonly selected = model<RuTreeNode | null>(null);

  protected readonly chevron = ruChevronRight;
  protected readonly roots = computed(() => [...this.nodes()]);
  protected readonly childrenOf = (node: RuTreeNode) => [...(node.children ?? [])];
  protected readonly expandable = hasChildren;

  private readonly tree = viewChild.required<CdkTree<RuTreeNode>>('tree');
  private readonly open = signal<ReadonlySet<RuTreeNode>>(new Set());

  constructor() {
    afterNextRender(() => {
      const walk = (nodes: readonly RuTreeNode[]): RuTreeNode[] => nodes.flatMap((n) => [n, ...walk(n.children ?? [])]);
      walk(this.nodes())
        .filter((n) => n.open && hasChildren(n))
        .forEach((n) => this.tree().expand(n));
    });
  }

  protected isOpen(node: RuTreeNode): boolean {
    return this.open().has(node);
  }

  protected setOpen(node: RuTreeNode, open: boolean): void {
    this.open.update((set) => {
      const next = new Set(set);
      if (open) next.add(node);
      else next.delete(node);
      return next;
    });
  }

  protected iconOf(node: RuTreeNode): RuIconData {
    if (hasChildren(node)) return this.isOpen(node) ? ruFolderOpen : ruFolder;
    return node.icon ?? ruFile;
  }

  /** Selects a node; folders also open or close. */
  protected pick(node: RuTreeNode): void {
    this.selected.set(node);
    if (hasChildren(node)) this.tree().toggle(node);
  }
}
