import { type CdkTree, CdkTreeModule } from '@angular/cdk/tree';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  signal,
  untracked,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';

import { RubyInteractive } from '../foundations/interactions/interactive';
import {
  rubyChevronRight,
  rubyFile,
  rubyFolder,
  rubyFolderOpen,
  RubyIcon,
  type RubyIconData,
} from '../icons';

export interface RubyTreeNode {
  readonly label: string;
  /** Leaf icon; folders show an open or closed folder. */
  readonly icon?: RubyIconData;
  readonly meta?: string;
  readonly children?: readonly RubyTreeNode[];
  /** Starts expanded. */
  readonly open?: boolean;
}

const hasChildren = (node: RubyTreeNode) => Boolean(node.children?.length);

/**
 * Nested, expandable items on the CDK tree: arrows move, Right and Left open and close, Enter
 * selects, typeahead jumps. Opening animates the height at the global speed, and an indent guide
 * runs down each open folder.
 *
 *   <ruby-tree [nodes]="files" [(selected)]="file" aria-label="Files" />
 */
@Component({
  selector: 'ruby-tree',
  imports: [CdkTreeModule, RubyIcon, RubyInteractive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-tree', '[attr.aria-label]': 'null' },
  template: `
    <cdk-tree
      #tree
      [dataSource]="roots()"
      [expansionKey]="nodeKey()"
      [childrenAccessor]="childrenOf"
      [attr.aria-label]="label()"
    >
      <cdk-nested-tree-node
        *cdkTreeNodeDef="let node"
        class="ruby-tree-node"
        [isExpandable]="expandable(node)"
        [cdkTreeNodeTypeaheadLabel]="node.label"
        [attr.data-selected]="selected() && nodeKey()(selected()!) === nodeKey()(node) ? '' : null"
        (expandedChange)="setOpen(node, $event)"
        (activation)="pick(node)"
        (click)="$event.stopPropagation()"
      >
        <!-- template-disable-next-line click-events-have-key-events, interactive-supports-focus -- the treeitem host handles the keyboard -->
        <div
          class="ruby-tree-row"
          rubyInteractive
          (click)="pick(node)"
        >
          <span
            class="ruby-tree-chevron"
            aria-hidden="true"
          >
            @if (expandable(node)) {
              <ruby-icon [icon]="chevron" />
            }
          </span>
          <ruby-icon
            class="ruby-tree-icon"
            [icon]="iconOf(node)"
          />
          <span class="ruby-tree-label">{{ node.label }}</span>
          @if (node.meta) {
            <span class="ruby-tree-meta">{{ node.meta }}</span>
          }
        </div>
        @if (expandable(node)) {
          <div
            class="ruby-tree-group"
            role="group"
            [attr.data-open]="isOpen(node) ? '' : null"
            [attr.inert]="isOpen(node) ? null : ''"
          >
            <div class="ruby-tree-group-inner"><ng-container cdkTreeNodeOutlet /></div>
          </div>
        }
      </cdk-nested-tree-node>
    </cdk-tree>
  `,
  styleUrl: './tree.scss',
})
export class RubyTree {
  readonly nodeKey = input<(node: RubyTreeNode) => unknown>((node) => node);
  readonly nodes = input.required<readonly RubyTreeNode[]>();
  readonly label = input<string>('', { alias: 'aria-label' });
  readonly selected = model<RubyTreeNode | null>(null);

  protected readonly chevron = rubyChevronRight;
  protected readonly roots = computed(() => [...this.nodes()]);
  protected readonly expandable = hasChildren;

  private readonly tree = viewChild.required<CdkTree<RubyTreeNode, unknown>>('tree');
  private readonly open = signal<ReadonlySet<unknown>>(new Set());

  constructor() {
    let previous = new Map<unknown, boolean | undefined>();
    afterRenderEffect(() => {
      const key = this.nodeKey();
      const walk = (nodes: readonly RubyTreeNode[]): RubyTreeNode[] =>
        nodes.flatMap((n) => [n, ...walk(n.children ?? [])]);
      const folders = walk(this.nodes()).filter(hasChildren);
      const tree = this.tree();
      untracked(() => {
        for (const node of folders) {
          if (node.open === undefined || previous.get(key(node)) === node.open) {
            continue;
          }
          if (node.open) {
            tree.expand(node);
          } else {
            tree.collapse(node);
          }
        }
        previous = new Map(folders.map((node) => [key(node), node.open]));
        this.open.set(new Set(folders.filter((node) => tree.isExpanded(node)).map(key)));
      });
    });
  }
  protected readonly childrenOf = (node: RubyTreeNode): RubyTreeNode[] => [
    ...(node.children ?? []),
  ];

  protected isOpen(node: RubyTreeNode): boolean {
    return this.open().has(this.nodeKey()(node));
  }

  protected setOpen(node: RubyTreeNode, open: boolean): void {
    this.open.update((set) => {
      const next = new Set(set);
      if (open) {
        next.add(this.nodeKey()(node));
      } else {
        next.delete(this.nodeKey()(node));
      }
      return next;
    });
  }

  protected iconOf(node: RubyTreeNode): RubyIconData {
    if (hasChildren(node)) {
      return this.isOpen(node) ? rubyFolderOpen : rubyFolder;
    }
    return node.icon ?? rubyFile;
  }

  /** Selects a node; folders also open or close. */
  protected pick(node: RubyTreeNode): void {
    this.selected.set(node);
    if (hasChildren(node)) {
      this.tree().toggle(node);
    }
  }
}
