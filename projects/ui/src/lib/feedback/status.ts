import { RuIconData, ruBell, ruCheck, ruInfo, ruLoaderCircle, ruTriangleAlert, ruX } from '../icons';

/** The status roles from the theme (`--success`, `--warning`, `--info`, `--danger`), plus neutral. */
export type RuStatus = 'neutral' | 'success' | 'warning' | 'info' | 'danger';

/** The icon each status shows unless a component is given its own. */
export const RU_STATUS_ICON: Record<RuStatus | 'loading', RuIconData> = {
  neutral: ruBell,
  success: ruCheck,
  warning: ruTriangleAlert,
  info: ruInfo,
  danger: ruX,
  loading: ruLoaderCircle,
};
