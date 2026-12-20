import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RubyConfig } from '@reazndev/ruby-ui';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyCodeBlock } from '@reazndev/ruby-ui/data';
import { INSTALL, INSTALL_EXAMPLE, REQUIREMENTS, STYLES } from '@showcase/kit/doc-content';
import { ScPage } from '@showcase/kit/kit';

@Component({
  selector: 'sc-installation-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ScPage, RubyCodeBlock, RubyButtonImports],
  template: `
    <sc-page
      title="Installation"
      lede="Install ruby-ui once per Angular app. Import the components you use in each template."
    >
      <section>
        <h2>Set up Ruby UI</h2>
        <ruby-code-block
          lang="bash"
          [lineNumbers]="false"
          code="ng add @reazndev/ruby-ui"
        />
        <h2>Install manually</h2>
        <p
          >Ruby UI 0.1.0 uses the
          <a href="https://github.com/reazndev/ruby-ui/blob/main/LICENSE">MIT license</a>.
          {{ requirements }}</p
        >
        <p
          >If npm only lists 0.0.1,
          <a href="https://github.com/reazndev/ruby-ui#install">build the package locally</a> for
          these examples.</p
        >
        <ruby-code-block
          lang="bash"
          [lineNumbers]="false"
          [code]="install"
        />
        <p
          >If the initial bundle exceeds Angular’s budget,
          <a
            href="https://github.com/reazndev/ruby-ui/blob/main/docs/configuration.md#bundle-budgets"
            >measure the production build before adjusting the limit</a
          >.</p
        >
        <p
          >CI tests Chromium. Safari and Firefox have no automated visual coverage. Without WebGL 2,
          image shaders use Canvas 2D and Living ASCII shows the original image.</p
        >
      </section>
      <section>
        <h2>Load the styles</h2>
        <p
          >Add this line at the top of your global styles.scss to load the theme, fonts and motion
          settings.</p
        >
        <ruby-code-block
          lang="scss"
          [lineNumbers]="false"
          [code]="styles"
        />
      </section>
      <section>
        <h2>Configure the app</h2>
        <p
          >Use provideRuby() in app.config.ts for Base. Set appearance to 'ruby' to keep the
          original design.</p
        >
        <ruby-code-block
          lang="ts"
          [lineNumbers]="false"
          [code]="config()"
        />
      </section>
      <section>
        <h2>Use a component</h2>
        <p>Add RubyButtonImports to the imports array, then put rubyButton on a native button.</p>
        <div class="sample"
          ><button
            rubyButton
            variant="primary"
            >Save changes</button
          ></div
        >
        <ruby-code-block
          lang="ts"
          [code]="example"
        />
      </section>
    </sc-page>
  `,
  styles: `
    section {
      display: grid;
      gap: 12px;
      min-width: 0;
    }
    a {
      color: var(--accent-fg);
    }
    h2,
    p {
      margin: 0;
    }
    h2 {
      font-size: 22px;
      font-weight: 650;
      letter-spacing: -0.02em;
    }
    p {
      color: var(--fg-2);
      font-size: 15px;
      line-height: 1.55;
    }
    .sample {
      padding: 12px 0;
    }
  `,
})
export class InstallationPage {
  protected readonly install = INSTALL;
  protected readonly styles = STYLES;
  private readonly appearance = inject(RubyConfig).appearance;
  protected readonly config = computed(() =>
    this.appearance() === 'ruby' ? "provideRuby({ appearance: 'ruby' })" : 'provideRuby()',
  );
  protected readonly requirements = REQUIREMENTS;
  protected readonly example = INSTALL_EXAMPLE;
}
