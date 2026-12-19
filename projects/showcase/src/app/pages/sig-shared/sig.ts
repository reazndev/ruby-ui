import { RubyInteractive, RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyIcon } from '@reazndev/ruby-ui/icons';
import { SC_KIT } from '@showcase/kit/kit';

/** Imports shared by the signature pages: the page kit, paint and states, and the tweak controls. */
export const SIG_IMPORTS = [
  SC_KIT,
  RubyShape,
  RubyLayer,
  RubyInteractive,
  RubyIcon,
  RubySegmented,
  RubyToggle,
  RubySwitch,
] as const;

/** Shared demo styles: a live demo over its tweak controls, a −1 field and round icon buttons. */
export const SIG_STYLES = `
  .sig-tweak { display: flex; flex-direction: column; gap: 16px; width: 100%; }
  .sig-stage { display: flex; justify-content: center; align-items: center; min-height: 120px; }
  .sig-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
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
  @media (prefers-contrast: more), (forced-colors: active) {
    .sig-field:has(input:focus) { --s-focus: 1; }
  }
  .sig-field ruby-icon { font-size: 16px; }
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
