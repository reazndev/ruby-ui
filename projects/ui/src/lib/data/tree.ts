import { type CdkTree, CdkTreeModule } from '@angular/cdk/tree';
import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  inject,
  input,
  model,
  output,
  signal,
  TemplateRef,
  untracked,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { distinctUntilChanged, map, type Observable, startWith, Subject } from 'rxjs';

import { RubySpinner } from '../actions/spinner';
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
  /** Starts expanded. Ignored while the tree has `expandedKeys`. */
  readonly open?: boolean;
  /**
   * Makes the node a folder before its children arrive, for children loaded on demand. Listen to
   * `nodeExpand` and supply `children` with new node data. Defaults to having `children`.
   */
  readonly hasChildren?: boolean;
  /** The folder's children are on their way: a spinner takes the chevron's place. */
  readonly loading?: boolean;
  /** The row can't be focused, selected, opened or closed. */
  readonly disabled?: boolean;
}

/**
 * - `single`: one selected node, in `selected`.
 * - `multiple`: each pick adds or removes a node from `selectedNodes`.
 * - `none`: rows are not selectable; picking a folder still opens it if `expandOnSelect`.
 */
export type RubyTreeSelection = 'single' | 'multiple' | 'none';

const hasChildren = (node: RubyTreeNode) => node.hasChildren ?? Boolean(node.children?.length);
const walk = (nodes: readonly RubyTreeNode[]): RubyTreeNode[] =>
  nodes.flatMap((node) => [node, ...walk(node.children ?? [])]);

export interface RubyTreeNodeContext {
  readonly $implicit: RubyTreeNode;
  /** The folder is open. Always false for a leaf. */
  readonly open: boolean;
  readonly selected: boolean;
}

/**
 * Custom content for every row, after the chevron. The tree keeps the row, its keyboard and its
 * selection, and names the row by `node.label`.
 *
 *   <ng-template rubyTreeNode let-node let-open="open">{{ node.label }}</ng-template>
 */
@Directive({ selector: 'ng-template[rubyTreeNode]' })
export class RubyTreeNodeTemplate {
  static ngTemplateContextGuard(
    _dir: RubyTreeNodeTemplate,
    _context: unknown,
  ): _context is RubyTreeNodeContext {
    return true;
  }
  readonly template = inject<TemplateRef<RubyTreeNodeContext>>(TemplateRef);
}

/**
 * Nested, expandable items on the CDK tree: arrows move, Right and Left open and close, Enter
 * selects, typeahead jumps. Opening animates the height at the global speed, and an indent guide
 * runs down each open folder.
 *
 *   <ruby-tree [nodes]="files" [(selected)]="file" aria-label="Files" />
 */
@Component({
  selector: 'ruby-tree',
  imports: [CdkTreeModule, NgTemplateOutlet, RubyIcon, RubyInteractive, RubySpinner],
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
      [attr.aria-multiselectable]="selection() === 'multiple' ? 'true' : null"
    >
      <cdk-nested-tree-node
        *cdkTreeNodeDef="let node"
        class="ruby-tree-node"
        [isExpandable]="expandable(node)"
        [isDisabled]="!!node.disabled"
        [cdkTreeNodeTypeaheadLabel]="node.label"
        [attr.aria-label]="rowTemplate() ? node.label : null"
        [attr.aria-selected]="ariaSelected(node)"
        [attr.aria-disabled]="node.disabled ? 'true' : null"
        [attr.aria-busy]="node.loading ? 'true' : null"
        [attr.data-selected]="isSelected(node) ? '' : null"
        [attr.data-disabled]="node.disabled ? '' : null"
        (expandedChange)="setOpen(node, $event)"
        (activation)="pick(node)"
        (click)="$event.stopPropagation()"
      >
        <!-- template-disable-next-line click-events-have-key-events, interactive-supports-focus -- the treeitem host handles the keyboard -->
        <div
          class="ruby-tree-row"
          rubyInteractive
          (click)="rowClick(node, $event)"
        >
          <span
            class="ruby-tree-chevron"
            aria-hidden="true"
            [attr.data-toggle]="chevronToggles(node) ? '' : null"
            (click)="chevronClick(node, $event)"
          >
            @if (node.loading) {
              <ruby-spinner [size]="12" />
            } @else if (expandable(node)) {
              <ruby-icon [icon]="chevron" />
            }
          </span>
          @if (rowTemplate(); as row) {
            <ng-container
              *ngTemplateOutlet="
                row.template;
                context: { $implicit: node, open: isOpen(node), selected: isSelected(node) }
              "
            />
          } @else {
            <ruby-icon
              class="ruby-tree-icon"
              [icon]="iconOf(node)"
            />
            <span class="ruby-tree-label">{{ node.label }}</span>
            @if (node.meta) {
              <span class="ruby-tree-meta">{{ node.meta }}</span>
            }
          }
        </div>
        @if (expandable(node)) {
          <div
            class="ruby-tree-group"
            role="group"
            [attr.data-open]="showsChildren(node) ? '' : null"
            [attr.inert]="showsChildren(node) ? null : ''"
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
  readonly selection = input<RubyTreeSelection>('single');
  /** The selected node when `selection` is `single`. */
  readonly selected = model<RubyTreeNode | null>(null);
  /** The selected nodes when `selection` is `multiple`, in the order they were picked. */
  readonly selectedNodes = model<readonly RubyTreeNode[]>([]);
  /**
   * Picking a folder also opens or closes it. Turn it off to open folders only from the chevron and
   * the arrow keys.
   */
  readonly expandOnSelect = input(true, { transform: booleanAttribute });
  /**
   * The open folders, by `nodeKey`. While set, it decides expansion and each node's `open` is
   * ignored. Bind it two-way: the tree emits `expandedKeysChange` when the user opens or closes a
   * folder.
   */
  readonly expandedKeys = input<readonly unknown[] | undefined>(undefined);
  readonly expandedKeysChange = output<unknown[]>();
  /** The user opened a folder. Load its children here when it has `hasChildren` and none yet. */
  readonly nodeExpand = output<RubyTreeNode>();

  protected readonly chevron = rubyChevronRight;
  protected readonly roots = computed(() => [...this.nodes()]);
  protected readonly expandable = hasChildren;
  protected readonly rowTemplate = contentChild(RubyTreeNodeTemplate);

  private readonly tree = viewChild.required<CdkTree<RubyTreeNode, unknown>>('tree');
  private readonly open = signal<ReadonlySet<unknown>>(new Set());
  private readonly selectedKeys = computed(() => {
    const key = this.nodeKey();
    if (this.selection() === 'multiple') {
      return new Set(this.selectedNodes().map(key));
    }
    const selected = this.selected();
    return new Set(this.selection() === 'single' && selected !== null ? [key(selected)] : []);
  });
  private readonly byKey = computed(() => {
    const key = this.nodeKey();
    return new Map(walk(this.nodes()).map((node) => [key(node), node]));
  });
  /**
   * The CDK reads a node's children once, when its row renders. Node data that keeps a key but
   * brings new children, such as children loaded on demand, reaches the row through this.
   */
  private readonly nodesChanged = new Subject<void>();
  /** Set while the tree itself opens or closes folders, so only the user's changes are emitted. */
  private syncing = false;

  constructor() {
    let previous = new Map<unknown, boolean | undefined>();
    afterRenderEffect(() => {
      const key = this.nodeKey();
      const folders = walk(this.nodes()).filter(hasChildren);
      const controlled = this.expandedKeys();
      const tree = this.tree();
      untracked(() => {
        this.nodesChanged.next();
        const wanted = controlled && new Set(controlled);
        this.syncing = true;
        for (const node of folders) {
          const open = wanted ? wanted.has(key(node)) : node.open;
          if (open === undefined || (!wanted && previous.get(key(node)) === open)) {
            continue;
          }
          if (open) {
            tree.expand(node);
          } else {
            tree.collapse(node);
          }
        }
        this.syncing = false;
        previous = new Map(folders.map((node) => [key(node), node.open]));
        this.open.set(new Set(folders.filter((node) => tree.isExpanded(node)).map(key)));
      });
    });
  }
  protected readonly childrenOf = (node: RubyTreeNode): Observable<RubyTreeNode[]> => {
    const key = this.nodeKey()(node);
    return this.nodesChanged.pipe(
      startWith(undefined),
      map(() => (this.byKey().get(key) ?? node).children),
      distinctUntilChanged(),
      map((children) => [...(children ?? [])]),
    );
  };

  protected isOpen(node: RubyTreeNode): boolean {
    return this.open().has(this.nodeKey()(node));
  }

  /** A folder waiting for its children stays shut, so the group opens once they arrive. */
  protected showsChildren(node: RubyTreeNode): boolean {
    return this.isOpen(node) && Boolean(node.children?.length);
  }

  protected isSelected(node: RubyTreeNode): boolean {
    return this.selectedKeys().has(this.nodeKey()(node));
  }

  protected ariaSelected(node: RubyTreeNode): 'true' | 'false' | null {
    if (this.isSelected(node)) {
      return 'true';
    }
    return this.selection() === 'multiple' ? 'false' : null;
  }

  protected chevronToggles(node: RubyTreeNode): boolean {
    return !this.expandOnSelect() && hasChildren(node) && node.disabled !== true;
  }

  protected setOpen(node: RubyTreeNode, open: boolean): void {
    const key = this.nodeKey()(node);
    this.open.update((set) => {
      const next = new Set(set);
      if (open) {
        next.add(key);
      } else {
        next.delete(key);
      }
      return next;
    });
    if (this.syncing) {
      return;
    }
    this.expandedKeysChange.emit([...this.open()]);
    if (open) {
      this.nodeExpand.emit(node);
    }
  }

  protected iconOf(node: RubyTreeNode): RubyIconData {
    if (hasChildren(node)) {
      return this.isOpen(node) ? rubyFolderOpen : rubyFolder;
    }
    return node.icon ?? rubyFile;
  }

  /** With `expandOnSelect` off, the chevron opens and closes the folder without picking it. */
  protected chevronClick(node: RubyTreeNode, event: Event): void {
    if (this.chevronToggles(node)) {
      event.preventDefault();
      this.tree().toggle(node);
    }
  }

  protected rowClick(node: RubyTreeNode, event: Event): void {
    if (!event.defaultPrevented) {
      this.pick(node);
    }
  }

  /** Selects a node as `selection` says; folders also open or close when `expandOnSelect`. */
  protected pick(node: RubyTreeNode): void {
    if (node.disabled === true) {
      return;
    }
    const mode = this.selection();
    if (mode === 'single') {
      this.selected.set(node);
    } else if (mode === 'multiple') {
      const key = this.nodeKey();
      const picked = this.selectedNodes();
      this.selectedNodes.set(
        this.isSelected(node)
          ? picked.filter((other) => key(other) !== key(node))
          : [...picked, node],
      );
    }
    if (this.expandOnSelect() && hasChildren(node)) {
      this.tree().toggle(node);
    }
  }
}
