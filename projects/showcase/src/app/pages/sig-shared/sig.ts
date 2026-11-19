import { RuIcon, RuInteractive, RuLayer, RuShape } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

/** Imports shared by the signature pages: the page kit plus paint and states for demo controls. */
export const SIG_IMPORTS = [SC_KIT, RuShape, RuLayer, RuInteractive, RuIcon] as const;

/** Shared demo styles: a −1 field and round icon buttons. */
export const SIG_STYLES = `
  .sig-field {
    display: flex;
    align-items: center;
    gap: 8px;
    width: min(100%, 280px);
    height: calc(38px * var(--density));
    padding: 0 14px;
    border-radius: var(--r);
    color: var(--fg-3);
    cursor: text;
  }
  .sig-field:focus-within { --s-focus: 1; }
  .sig-field ru-icon { font-size: 16px; }
  .sig-field input {
    flex: 1;
    min-width: 0;
    height: 100%;
    padding: 0;
    border: 0;
    background: none;
    color: var(--fg);
    font: 400 15px var(--font);
    outline: none;
  }
  .sig-field input::placeholder { color: var(--fg-3); }
  .sig-round {
    display: inline-grid;
    place-items: center;
    width: 36px;
    height: 36px;
    padding: 0;
    border: 0;
    border-radius: var(--r);
    color: var(--fg-2);
    font-size: 16px;
    cursor: pointer;
  }
`;
