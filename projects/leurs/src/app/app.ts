import { Clipboard } from '@angular/cdk/clipboard';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  RU_COMMAND_MENU,
  RuAsciiArt,
  RuAvatar,
  RuBlock,
  RuButton,
  RuCommand,
  RuCtaBand,
  RuFaq,
  RuFaqItem,
  RuFooterColumn,
  RuHero,
  RuIconButton,
  RuKbd,
  RuSiteFooter,
  RuTextLoop,
  RuTheme,
  RuToaster,
  RuTooltipTrigger,
  RuTopBar,
  ruArrowRight,
  ruCopy,
  ruExternalLink,
  ruMoon,
  ruSearch,
  ruSun,
  ruTerminal,
} from '@reazndev/ruby-ui';
import { BrowserState, moduleOf } from './browser-state';
import { LrCommandBrowser } from './command-browser';
import { LrFeatures } from './features';
import { usage } from './model';
import { LrSelfHost } from './self-host';

const REPO = 'https://github.com/IM23d/leurs';

@Component({
  selector: 'lr-root',
  imports: [
    RU_COMMAND_MENU,
    RuTopBar,
    RuButton,
    RuIconButton,
    RuKbd,
    RuTooltipTrigger,
    RuHero,
    RuAsciiArt,
    RuTextLoop,
    RuBlock,
    RuAvatar,
    RuFaq,
    RuCtaBand,
    RuSiteFooter,
    LrFeatures,
    LrCommandBrowser,
    LrSelfHost,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-top-bar class="bar">
      <a class="brand" href="#top"><img src="logo.png" alt="" width="26" height="26" />leurs</a>
      <span class="grow"></span>
      <nav class="links" aria-label="Sections">
        <a ruButton variant="ghost" size="sm" href="#features">Features</a>
        <a ruButton variant="ghost" size="sm" href="#commands">Commands</a>
        <a ruButton variant="ghost" size="sm" href="#self-host">Self-host</a>
      </nav>
      <button ruButton size="sm" class="find" [icon]="searchIcon" [ruCommandTrigger]="menu">Find a command<ru-kbd keys="mod+k" /></button>
      <button ruIconButton size="sm" [icon]="theme.resolved() === 'dark' ? sun : moon"
        [aria-label]="theme.resolved() === 'dark' ? 'Switch to light' : 'Switch to dark'"
        [ruTooltip]="theme.resolved() === 'dark' ? 'Light' : 'Dark'" (click)="flipTheme()"></button>
      <a ruIconButton size="sm" [href]="repo" target="_blank" rel="noopener" [icon]="external" aria-label="leurs on GitHub" ruTooltip="GitHub"></a>
    </ru-top-bar>
    <ru-command-menu #menu [commands]="menuCommands" shortcut="mod+k" [placeholder]="'Search ' + state.all.length + ' commands'" storageKey="lr-cmd" />

    <main class="page" id="top">
      <ru-hero>
        <ru-ascii-art ruHeroArt pattern="noise" cell="12" [color]="mist" label="Drifting noise" />
        <p ruHeroEyebrow class="eyebrow"><img src="logo.png" alt="" width="22" height="22" />leurs for Discord</p>
        <h1 ruHeroTitle>The bot that <ru-text-loop class="word" [words]="words" /></h1>
        <p ruHeroLede>Levels, economy, moderation and a pile of small tools. Every command works as a slash command and with your server's prefix.</p>
        <div ruHeroActions>
          <a ruButton variant="primary" size="lg" href="#commands" [iconEnd]="arrow">Browse commands</a>
          <a ruButton variant="ghost" size="lg" href="#self-host" [icon]="terminal">Run your own</a>
        </div>
      </ru-hero>

      <ru-block id="features" eyebrow="Features" heading="Everything a server asks for" lede="Try them: these work like the real commands, minus Discord.">
        <lr-features />
      </ru-block>

      <ru-block id="commands" eyebrow="Commands" [heading]="state.all.length + ' commands, two ways to type them'"
        lede="Type /command for the slash version, or use the prefix. Press / to search, or {{ mod }}K anywhere to jump to one.">
        <lr-command-browser />
      </ru-block>

      <ru-block id="self-host" eyebrow="Self-host" heading="Run your own leurs" lede="Docker, a published image, or plain Node.js.">
        <lr-self-host />
      </ru-block>

      <ru-faq layout="aside" heading="Questions" lede="Short answers to what people ask first." [items]="faq" />

      <ru-block eyebrow="Team" heading="Made by IM23d">
        <div class="team">
          @for (p of team; track p.login) {
            <a class="person" [href]="'https://github.com/' + p.login" target="_blank" rel="noopener">
              <ru-avatar [name]="p.name" [src]="'https://github.com/' + p.login + '.png?size=96'" [size]="56" />
              <span class="pn">{{ p.name }}</span>
              <span class="pr">{{ p.role }}</span>
            </a>
          }
        </div>
      </ru-block>

      <ru-cta-band heading="Open source, MIT licensed" lede="Read the code, open an issue or send a pull request.">
        <a ruButton variant="primary" size="lg" [href]="repo" target="_blank" rel="noopener" [iconEnd]="arrow">View on GitHub</a>
      </ru-cta-band>

      <ru-site-footer [columns]="footer" note="© 2026 IM23d · MIT License">
        <span ruFooterBrand class="brand"><img src="logo.png" alt="" width="22" height="22" />leurs</span>
      </ru-site-footer>
    </main>
  `,
  styles: `
    :host { display: block; max-width: 1180px; margin-inline: auto; padding-inline: 16px; }
    .bar { margin-bottom: 8px; }
    .brand { display: inline-flex; align-items: center; gap: 9px; font-weight: 700; font-size: 16px; color: var(--fg); text-decoration: none; }
    .brand img, .eyebrow img { border-radius: 50%; }
    .grow { flex: 1; }
    .links { display: flex; gap: 2px; margin-right: 4px; }
    .find ru-kbd { margin-left: 8px; }
    .eyebrow { display: inline-flex; align-items: center; gap: 8px; }
    .word { color: var(--accent-fg); }
    .page { display: flex; flex-direction: column; gap: clamp(72px, 10vw, 120px); padding-bottom: 32px; }
    [id] { scroll-margin-top: 80px; }
    .team { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px 28px; }
    .person { display: flex; flex-direction: column; align-items: center; gap: 4px; width: 112px; text-decoration: none; }
    .person ru-avatar { margin-bottom: 6px; transition: translate var(--t-hover) var(--ease-out); }
    .person:hover ru-avatar { translate: 0 0.5px; }
    .pn { color: var(--fg); font-weight: 600; font-size: 14px; }
    .pr { color: var(--fg-3); font-size: 13px; }
    @media (max-width: 760px) {
      .links { display: none; }
      .find { display: none; }
    }
  `,
})
export class App {
  protected readonly theme = inject(RuTheme);
  protected readonly state = inject(BrowserState);
  private readonly clipboard = inject(Clipboard);
  private readonly toaster = inject(RuToaster);

  protected readonly repo = REPO;
  protected readonly mod = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl+';
  protected readonly searchIcon = ruSearch;
  protected readonly sun = ruSun;
  protected readonly moon = ruMoon;
  protected readonly external = ruExternalLink;
  protected readonly arrow = ruArrowRight;
  protected readonly terminal = ruTerminal;
  protected readonly mist = ['--fg-3', '--ruby-900'];
  protected readonly words = ['levels you up', 'pays your rent', 'keeps the peace', 'clowns your friends', 'knows your birthday'];

  protected readonly menuCommands: RuCommand[] = this.state.all.map((c) => {
    const module = moduleOf(c);
    const copy = (mode: 'slash' | 'prefix'): RuCommand => ({
      id: `${c.module}-${c.path}-${mode}`,
      label: mode === 'slash' ? 'Copy slash command' : 'Copy prefix command',
      icon: ruCopy,
      run: () => this.copy(usage(c, mode)),
    });
    return {
      id: `${c.menu ? 'menu' : 'cmd'}-${c.path}`,
      label: c.menu ? `${c.path} (context menu)` : `/${c.path}`,
      icon: module.icon,
      group: module.label,
      hint: c.description,
      keywords: [c.description, ...c.aliases, ...(c.permission ? [c.permission] : [])],
      actions: c.menu ? [] : [copy('slash'), copy('prefix')],
      run: () => this.state.reveal(c),
    };
  });

  protected readonly faq: readonly RuFaqItem[] = [
    { question: 'Slash commands or the prefix?', answer: "Both. Every command works as a slash command and with the server's prefix, which defaults to -. Aliases only exist for the prefix." },
    { question: 'How do I change the prefix?', answer: 'An admin runs /prefix with the new prefix. Log channels and the jail role are set with /settings.' },
    { question: 'A command says the feature is not configured.', answer: 'Last.fm, AI, translation and image search need API keys. Whoever hosts the bot adds them to .env.' },
    { question: 'Where is my data stored?', answer: 'In one SQLite database next to the bot, ./data/leurs.db when it runs with Docker.' },
    { question: 'Some commands are missing in my server.', answer: 'Slash commands are registered with npm run deploy:commands. Run it again after a command changes.' },
  ];

  protected readonly team = [
    { login: 'bettercallmilan', name: 'Milan', role: 'Lead Developer' },
    { login: 'reazndev', name: 'Reazn', role: 'Developer' },
    { login: 'seakyy', name: 'Seakyy', role: 'Developer' },
    { login: 'lhilfiker', name: 'lhilfiker', role: 'Contributor' },
    { login: 'PianoNic', name: 'PianoNic', role: 'Contributor' },
  ];

  protected readonly footer: readonly RuFooterColumn[] = [
    { heading: 'Bot', links: [{ label: 'Features', href: '#features' }, { label: 'Commands', href: '#commands' }, { label: 'Self-host', href: '#self-host' }] },
    { heading: 'Project', links: [{ label: 'GitHub', href: REPO }, { label: 'Releases', href: `${REPO}/releases` }, { label: 'License', href: `${REPO}/blob/main/LICENSE` }] },
  ];

  protected flipTheme(): void {
    this.theme.mode.set(this.theme.resolved() === 'dark' ? 'light' : 'dark');
  }

  private copy(text: string): void {
    this.clipboard.copy(text);
    this.toaster.show({ title: `Copied ${text}`, status: 'success', duration: 1800 });
  }
}
