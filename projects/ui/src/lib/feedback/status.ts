import {
  rubyBell,
  rubyCheck,
  type RubyIconData,
  rubyInfo,
  rubyLoaderCircle,
  rubyTriangleAlert,
  rubyX,
} from '../icons';

/** The status roles from the theme (`--success`, `--warning`, `--info`, `--danger`), plus neutral. */
export type RubyStatus = 'neutral' | 'success' | 'warning' | 'info' | 'danger';

/** The icon each status shows unless a component is given its own. */
export const RUBY_STATUS_ICON: Record<RubyStatus | 'loading', RubyIconData> = {
  neutral: rubyBell,
  success: rubyCheck,
  warning: rubyTriangleAlert,
  info: rubyInfo,
  danger: rubyX,
  loading: rubyLoaderCircle,
};
