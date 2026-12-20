import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { RubyTree, type RubyTreeNode, RubyTreeNodeTemplate } from './tree';
import { fixtureHost } from '../../fixture-host';

const nodes: RubyTreeNode[] = [
  { label: 'src', open: true, children: [{ label: 'main.ts', meta: '2 KB' }] },
  { label: 'README.md' },
];

@Component({
  imports: [RubyTree, RubyTreeNodeTemplate],
  template: `
    <ruby-tree
      [nodes]="nodes"
      [(selected)]="selected"
      aria-label="Files"
    >
      @if (custom()) {
        <ng-template
          rubyTreeNode
          let-node
          let-open="open"
          let-selected="selected"
          ><b class="custom">{{ node.label }}|{{ open }}|{{ selected }}</b></ng-template
        >
      }
    </ruby-tree>
  `,
})
class TreeHost {
  readonly nodes = nodes;
  readonly selected = signal<RubyTreeNode | null>(null);
  readonly custom = signal(true);
}

function render(custom = true) {
  const fixture = TestBed.createComponent(TreeHost);
  fixture.componentInstance.custom.set(custom);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const items = () => [...host.querySelectorAll<HTMLElement>('[role="treeitem"]')];
  const row = (label: string) =>
    items().find(
      (item) => item.querySelector('.ruby-tree-row')?.textContent.includes(label) === true,
    );
  return { fixture, host, items, row };
}

describe('Tree node template', () => {
  it('renders the default icon, label and meta without a template', () => {
    const { host, items } = render(false);
    expect(host.querySelector('.ruby-tree-label')?.textContent).toBe('src');
    expect(host.querySelector('.ruby-tree-meta')?.textContent).toBe('2 KB');
    expect(items().every((item) => !item.hasAttribute('aria-label'))).toBe(true);
  });

  it('fills each row with the template and its context, keeping the chevron', () => {
    const { host, row } = render();
    expect(host.querySelector('.ruby-tree-label')).toBeNull();
    expect(row('src')?.querySelector('.ruby-tree-chevron ruby-icon')).not.toBeNull();
    expect(row('src')?.querySelector('.custom')?.textContent).toBe('src|true|false');
    expect(row('README')?.querySelector('.custom')?.textContent).toBe('README.md|false|false');
  });

  it('keeps selection and names each row by its label', () => {
    const { fixture, row } = render();
    const readme = row('README');
    readme?.querySelector<HTMLElement>('.ruby-tree-row')?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()?.label).toBe('README.md');
    expect(readme?.hasAttribute('data-selected')).toBe(true);
    expect(readme?.querySelector('.custom')?.textContent).toBe('README.md|false|true');
    expect(readme?.getAttribute('aria-label')).toBe('README.md');
  });
});

const byLabel = (node: RubyTreeNode) => node.label;

@Component({
  imports: [RubyTree],
  template: `
    <ruby-tree
      [nodes]="nodes()"
      [nodeKey]="key"
      [selection]="selection()"
      [expandOnSelect]="expandOnSelect()"
      [expandedKeys]="expandedKeys()"
      [(selected)]="selected"
      [(selectedNodes)]="selectedNodes"
      (expandedKeysChange)="keyChanges.push($event); expandedKeys() && expandedKeys.set($event)"
      (nodeExpand)="expanded.push($event.label)"
      aria-label="Files"
    />
  `,
})
class OptionsHost {
  readonly key = byLabel;
  readonly nodes = signal<readonly RubyTreeNode[]>([]);
  readonly selection = signal<'single' | 'multiple' | 'none'>('single');
  readonly expandOnSelect = signal(true);
  readonly expandedKeys = signal<readonly unknown[] | undefined>(undefined);
  readonly selected = signal<RubyTreeNode | null>(null);
  readonly selectedNodes = signal<readonly RubyTreeNode[]>([]);
  readonly keyChanges: unknown[][] = [];
  readonly expanded: string[] = [];
}

function renderOptions(nodes: readonly RubyTreeNode[], setup?: (host: OptionsHost) => void) {
  const fixture = TestBed.createComponent(OptionsHost);
  const component = fixture.componentInstance;
  component.nodes.set(nodes);
  setup?.(component);
  fixture.detectChanges();
  const host = fixtureHost(fixture);
  const item = (label: string) => {
    const found = [...host.querySelectorAll<HTMLElement>('[role="treeitem"]')].find(
      (el) => el.querySelector(':scope > .ruby-tree-row .ruby-tree-label')?.textContent === label,
    );
    if (!found) {
      throw new Error(`No row ${label}`);
    }
    return found;
  };
  const click = (label: string, part = '.ruby-tree-row') => {
    item(label)
      .querySelector<HTMLElement>(
        `:scope > .ruby-tree-row${part === '.ruby-tree-row' ? '' : ` ${part}`}`,
      )
      ?.click();
    fixture.detectChanges();
  };
  const group = (label: string) => item(label).querySelector(':scope > .ruby-tree-group');
  return { fixture, component, host, item, click, group };
}

describe('Tree children on demand', () => {
  it('makes a node without children a folder and asks for them when the user opens it', () => {
    const { component, item, click, group } = renderOptions([{ label: 'lib', hasChildren: true }]);
    expect(item('lib').getAttribute('aria-expanded')).toBe('false');
    click('lib');
    expect(component.expanded).toEqual(['lib']);
    expect(item('lib').getAttribute('aria-expanded')).toBe('true');
    // Open, but the group stays shut until there is something in it.
    expect(group('lib')?.hasAttribute('data-open')).toBe(false);
  });

  it('shows a spinner while loading, then opens the group with the new children', () => {
    const { fixture, component, item, click, group } = renderOptions([
      { label: 'lib', hasChildren: true },
    ]);
    click('lib');
    component.nodes.set([{ label: 'lib', hasChildren: true, loading: true }]);
    fixture.detectChanges();
    expect(item('lib').getAttribute('aria-busy')).toBe('true');
    expect(item('lib').querySelector('.ruby-tree-chevron ruby-spinner')).not.toBeNull();

    component.nodes.set([{ label: 'lib', children: [{ label: 'util.ts' }] }]);
    fixture.detectChanges();
    expect(item('lib').hasAttribute('aria-busy')).toBe(false);
    expect(item('lib').getAttribute('aria-expanded')).toBe('true');
    expect(group('lib')?.hasAttribute('data-open')).toBe(true);
    expect(item('util.ts').getAttribute('aria-level')).toBe('2');
    expect(component.expanded).toEqual(['lib']);
  });

  it('emits nothing when node data opens a folder', () => {
    const { component, item } = renderOptions([
      { label: 'src', open: true, children: [{ label: 'a.ts' }] },
    ]);
    expect(item('src').getAttribute('aria-expanded')).toBe('true');
    expect(component.expanded).toEqual([]);
    expect(component.keyChanges).toEqual([]);
  });
});

const nested: RubyTreeNode[] = [
  {
    label: 'src',
    open: true,
    children: [{ label: 'app', children: [{ label: 'main.ts' }] }, { label: 'index.ts' }],
  },
  { label: 'docs', children: [{ label: 'guide.md' }] },
];

describe('Tree expandedKeys', () => {
  it('opens exactly the given folders, nested ones included, and ignores open', () => {
    const { item } = renderOptions(nested, (host) => host.expandedKeys.set(['src', 'app']));
    expect(item('src').getAttribute('aria-expanded')).toBe('true');
    expect(item('app').getAttribute('aria-expanded')).toBe('true');
    expect(item('docs').getAttribute('aria-expanded')).toBe('false');
  });

  it('follows changes to the keys without emitting them back', () => {
    const { fixture, component, item } = renderOptions(nested, (host) =>
      host.expandedKeys.set(['src']),
    );
    component.expandedKeys.set(['docs']);
    fixture.detectChanges();
    expect(item('src').getAttribute('aria-expanded')).toBe('false');
    expect(item('docs').getAttribute('aria-expanded')).toBe('true');
    expect(component.keyChanges).toEqual([]);
  });

  it('emits the new keys when the user opens or closes a folder', () => {
    const { component, item, click } = renderOptions(nested, (host) =>
      host.expandedKeys.set(['src']),
    );
    click('app');
    expect(component.keyChanges.at(-1)).toEqual(['src', 'app']);
    expect(component.expandedKeys()).toEqual(['src', 'app']);
    expect(item('app').getAttribute('aria-expanded')).toBe('true');
    click('src');
    expect(component.keyChanges.at(-1)).toEqual(['app']);
    expect(item('src').getAttribute('aria-expanded')).toBe('false');
    // The nested folder keeps its own state while its parent is shut.
    expect(item('app').getAttribute('aria-expanded')).toBe('true');
    expect(component.expanded).toEqual(['app']);
  });
});

describe('Tree selection', () => {
  it('selects without opening when expandOnSelect is off, and opens from the chevron', () => {
    const { component, item, click } = renderOptions(nested, (host) =>
      host.expandOnSelect.set(false),
    );
    click('docs');
    expect(component.selected()?.label).toBe('docs');
    expect(item('docs').getAttribute('aria-expanded')).toBe('false');
    click('docs', '.ruby-tree-chevron');
    expect(item('docs').getAttribute('aria-expanded')).toBe('true');
    expect(component.expanded).toEqual(['docs']);
    click('index.ts', '.ruby-tree-chevron');
    expect(component.selected()?.label).toBe('index.ts');
  });

  it('reads expandOnSelect as a boolean attribute', () => {
    const fixture = TestBed.createComponent(RubyTree);
    fixture.componentRef.setInput('expandOnSelect', 'false');
    expect(fixture.componentInstance.expandOnSelect()).toBe(false);
    fixture.componentRef.setInput('expandOnSelect', '');
    expect(fixture.componentInstance.expandOnSelect()).toBe(true);
  });

  it('opens folders but selects nothing with selection none', () => {
    const { component, item, click } = renderOptions(nested, (host) => host.selection.set('none'));
    click('docs');
    click('index.ts');
    expect(component.selected()).toBeNull();
    expect(item('docs').getAttribute('aria-expanded')).toBe('true');
    expect(item('index.ts').hasAttribute('data-selected')).toBe(false);
    expect(item('index.ts').hasAttribute('aria-selected')).toBe(false);
  });

  it('adds and removes nodes with selection multiple', () => {
    const { host, component, item, click } = renderOptions(nested, (h) =>
      h.selection.set('multiple'),
    );
    expect(host.querySelector('cdk-tree')?.getAttribute('aria-multiselectable')).toBe('true');
    click('index.ts');
    click('main.ts');
    expect(component.selectedNodes().map(byLabel)).toEqual(['index.ts', 'main.ts']);
    expect(item('index.ts').getAttribute('aria-selected')).toBe('true');
    expect(item('docs').getAttribute('aria-selected')).toBe('false');
    click('index.ts');
    expect(component.selectedNodes().map(byLabel)).toEqual(['main.ts']);
    expect(item('index.ts').getAttribute('aria-selected')).toBe('false');
    expect(component.selected()).toBeNull();
  });

  it('marks the single selected node with aria-selected', () => {
    const { item, click } = renderOptions(nested);
    click('index.ts');
    expect(item('index.ts').getAttribute('aria-selected')).toBe('true');
    expect(item('docs').hasAttribute('aria-selected')).toBe(false);
  });
});

describe('Tree disabled nodes and keyboard', () => {
  const rows: RubyTreeNode[] = [
    { label: 'alpha' },
    { label: 'beta', disabled: true, children: [{ label: 'inner' }] },
    { label: 'gamma' },
    { label: 'readme' },
  ];

  const key = (target: Element, name: string) =>
    target.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true }));

  it('ignores picks on a disabled node and marks it', () => {
    const { component, item, click } = renderOptions(rows);
    click('beta');
    expect(component.selected()).toBeNull();
    expect(item('beta').getAttribute('aria-expanded')).toBe('false');
    expect(item('beta').getAttribute('aria-disabled')).toBe('true');
  });

  it('skips disabled nodes with the arrows and selects with Enter', () => {
    const { fixture, component, item } = renderOptions(rows);
    item('alpha').focus();
    key(item('alpha'), 'ArrowDown');
    fixture.detectChanges();
    expect(document.activeElement).toBe(item('gamma'));
    key(item('gamma'), 'Enter');
    fixture.detectChanges();
    expect(component.selected()?.label).toBe('gamma');
  });

  it('jumps to a label by typeahead', async () => {
    const { fixture, item } = renderOptions(rows);
    item('alpha').focus();
    key(item('alpha'), 'r');
    await new Promise((resolve) => setTimeout(resolve, 250));
    fixture.detectChanges();
    expect(document.activeElement).toBe(item('readme'));
  });
});
