import { type RubyPickOption } from '@reazndev/ruby-ui/pickers';

/** Side and Align controls for playgrounds of components that open a popup. */
export type ScSide = 'top' | 'bottom' | 'left' | 'right';
export type ScAlign = 'start' | 'center' | 'end';

export const SIDE_OPTIONS: Array<RubyPickOption<ScSide>> = [
  { value: 'top', label: 'Top' },
  { value: 'bottom', label: 'Bottom' },
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' },
];

/** Pick lists slide out from under their field, so they open above or below it only. */
export const PICK_SIDE_OPTIONS = SIDE_OPTIONS.filter(
  (option): option is RubyPickOption<'top' | 'bottom'> =>
    option.value === 'top' || option.value === 'bottom',
);

export const ALIGN_OPTIONS: Array<RubyPickOption<ScAlign>> = [
  { value: 'start', label: 'Start' },
  { value: 'center', label: 'Center' },
  { value: 'end', label: 'End' },
];

/** The placement string the components take: `bottom-start`, `top`, `right-end` and so on. */
export function placementOf<S extends ScSide>(
  side: S,
  align: ScAlign,
): S | `${S}-start` | `${S}-end` {
  return align === 'center' ? side : `${side}-${align}`;
}
