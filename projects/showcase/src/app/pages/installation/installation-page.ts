import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RubyCodeBlock } from '@reazndev/ruby-ui/data';
import { INSTALL, REQUIREMENTS, STYLES } from '../../kit/doc-content';
import { ScPage } from '../../kit/kit';

@Component({
  selector: 'sc-installation-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ScPage, RubyCodeBlock],
  template: `
    <sc-page title="Installation" lede="Install ruby-ui once per Angular app. Import the components you use in each template.">
      <section>
        <h2>Install the package</h2>
        <p>{{ requirements }}</p>
        <ruby-code-block lang="bash" [lineNumbers]="false" [code]="install" />
      </section>
      <section>
        <h2>Load the styles</h2>
        <p>Add this line at the top of your global styles.scss to load the theme, fonts and motion settings.</p>
        <ruby-code-block lang="scss" [lineNumbers]="false" [code]="styles" />
      </section>
    </sc-page>
  `,
  styles: `
    section { display: grid; gap: 12px; min-width: 0; }
    h2, p { margin: 0; }
    h2 { font-size: 22px; font-weight: 650; letter-spacing: -0.02em; }
    p { color: var(--fg-2); font-size: 15px; line-height: 1.55; }
  `,
})
export class InstallationPage {
  protected readonly install = INSTALL;
  protected readonly styles = STYLES;
  protected readonly requirements = REQUIREMENTS;
}
