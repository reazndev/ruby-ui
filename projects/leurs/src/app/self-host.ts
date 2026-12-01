import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RU_TABS, RuCell, RuCodeBlock, RuColumn, RuTable } from '@reazndev/ruby-ui';

interface EnvVar {
  readonly name: string;
  readonly use: string;
}

/** How to run your own copy of the bot, from the leurs README. */
@Component({
  selector: 'lr-self-host',
  imports: [RU_TABS, RuCell, RuCodeBlock, RuTable],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap">
      <p class="intro">
        You need a Discord application with a bot user. In the Developer Portal, turn on the
        <strong>Server Members</strong> and <strong>Message Content</strong> intents.
      </p>
      <ru-code-block lang="bash" [lineNumbers]="false" [code]="clone" />
      <ru-tabs variant="pill" [value]="tab()" (valueChange)="tab.set($any($event))">
        <ru-tab-list aria-label="How to run it">
          <button ruTab value="docker">Docker</button>
          <button ruTab value="server">Server image</button>
          <button ruTab value="node">Without Docker</button>
        </ru-tab-list>
        <div ruTabPanel value="docker">
          <ru-code-block lang="bash" filename="terminal" [lineNumbers]="false" [code]="docker" />
          <p class="note">The database lives in <code>./data/leurs.db</code>. <code>GET http://localhost:9992/health</code> returns 200 while the bot is connected.</p>
        </div>
        <div ruTabPanel value="server">
          <ru-code-block lang="bash" filename="terminal" [lineNumbers]="false" [code]="server" />
          <p class="note">CI publishes <code>ghcr.io/im23d/leurs</code> after the checks pass. On the server you only need <code>compose.yml</code>, <code>.env</code> and a <code>data</code> folder.</p>
        </div>
        <div ruTabPanel value="node">
          <ru-code-block lang="bash" filename="terminal" [lineNumbers]="false" [code]="node" />
          <p class="note">Needs Node.js 24 or newer. Run <code>npm run deploy:commands</code> again whenever a command changes.</p>
        </div>
      </ru-tabs>
      <h3>Configuration</h3>
      <p class="note">Every setting comes from <code>.env</code>. Commands whose key is missing reply that the feature is not configured.</p>
      <ru-table look="panel" narrow="stack" [data]="env" [columns]="columns">
        <ng-template ruCell="name" let-row><code>{{ row.name }}</code></ng-template>
      </ru-table>
    </div>
  `,
  styles: `
    :host { display: block; text-align: start; }
    .wrap { display: flex; flex-direction: column; gap: 16px; max-width: 820px; margin-inline: auto; }
    .intro, .note { margin: 0; color: var(--fg-2); font-size: 15px; line-height: 1.6; }
    .note { font-size: 14px; color: var(--fg-3); }
    [ruTabPanel] { display: flex; flex-direction: column; gap: 12px; padding-top: 12px; }
    code { font-family: ui-monospace, 'SF Mono', Menlo, monospace; font-size: 0.92em; color: var(--fg); }
    h3 { margin: 16px 0 0; font-size: 17px; font-weight: 650; color: var(--fg); }
  `,
})
export class LrSelfHost {
  protected readonly tab = signal('docker');
  protected readonly clone = `git clone https://github.com/IM23d/leurs.git
cd leurs
cp .env.example .env   # then fill in DISCORD_TOKEN and DISCORD_CLIENT_ID`;
  protected readonly docker = `npm ci                    # only needed once, for the next command
npm run deploy:commands   # registers the slash commands with Discord
docker compose up -d --build`;
  protected readonly server = `docker compose pull
docker compose run --rm leurs node scripts/deploy-commands.ts   # when commands changed
docker compose up -d`;
  protected readonly node = `npm ci
npm run deploy:commands
npm start`;

  protected readonly columns: readonly RuColumn<EnvVar>[] = [
    { key: 'name', label: 'Variable' },
    { key: 'use', label: 'Needed for' },
  ];
  protected readonly env: readonly EnvVar[] = [
    { name: 'DISCORD_TOKEN, DISCORD_CLIENT_ID', use: 'Always' },
    { name: 'DEV_GUILD_ID', use: 'Optional. Registers commands in one test server only' },
    { name: 'OWNER_IDS', use: 'Owner-only commands such as /usage' },
    { name: 'LASTFM_API_KEY', use: 'Last.fm commands' },
    { name: 'DEEPSEEK_API_KEY', use: '/ai and /translate' },
    { name: 'GOOGLE_API_KEY, GOOGLE_CSE_ID', use: '/image' },
    { name: 'HEALTH_PORT', use: 'Optional. Port for GET /health, 9992 by default' },
  ];
}
