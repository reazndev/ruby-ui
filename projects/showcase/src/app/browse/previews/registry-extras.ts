import { PreviewEntry } from '../preview';

const effect = () => import('./effect-previews');
const pattern = () => import('./pattern-previews');
const showpiece = () => import('./showpiece-extra-previews');
const example = () => import('./example-previews');
const block = () => import('./block-previews');
const chart = () => import('./chart-previews');

/** Live previews added in the second round for the extras page groups. One line per page path. */
export const EXTRAS_PREVIEWS: Record<string, PreviewEntry> = {
  'animate-height': { load: () => effect().then((m) => m.AnimateHeightPreview) },
  'content-swap': { load: () => effect().then((m) => m.ContentSwapPreview) },
  'text-loop': { load: () => effect().then((m) => m.TextLoopPreview) },
  'text-shimmer': { load: () => effect().then((m) => m.TextShimmerPreview) },
  'in-view': { load: () => effect().then((m) => m.InViewPreview) },
  'layout-transition': { load: () => effect().then((m) => m.LayoutPreview) },
  'text-scramble': { load: () => effect().then((m) => m.TextScramblePreview) },
  'spotlight': { load: () => effect().then((m) => m.SpotlightPreview) },
  'progressive-blur': { load: () => effect().then((m) => m.ProgressiveBlurPreview) },

  'settings-section': { load: () => pattern().then((m) => m.SettingsPreview) },
  'save-bar': { load: () => pattern().then((m) => m.SaveBarPreview) },
  'onboarding-checklist': { load: () => pattern().then((m) => m.OnboardingPreview) },
  'auth': { load: () => pattern().then((m) => m.AuthPreview) },
  'appearance': { load: () => pattern().then((m) => m.AppearancePreview) },

  'cursor': { load: () => showpiece().then((m) => m.CursorTrailPreview) },
  'preloaders': { load: () => showpiece().then((m) => m.PreloadersPreview) },
  'dock': { load: () => showpiece().then((m) => m.DockPreview) },
  'morphing-dialog': { load: () => showpiece().then((m) => m.MorphDialogPreview) },

  'dashboard': { load: () => example().then((m) => m.DashboardPreview) },
  'settings': { load: () => example().then((m) => m.SettingsExamplePreview) },
  'inbox': { load: () => example().then((m) => m.InboxPreview) },

  'landing': { load: () => block().then((m) => m.LandingPreview) },
  'hero': { load: () => block().then((m) => m.HeroPreview) },
  'project-grid': { load: () => block().then((m) => m.ProjectsPreview) },
  'pricing': { load: () => block().then((m) => m.PricingPreview) },
  'call-to-action': { load: () => block().then((m) => m.CtaPreview) },
  'footer': { load: () => block().then((m) => m.FooterPreview) },

  'area-chart': { load: () => chart().then((m) => m.AreaChartPreview) },
  'bar-chart': { load: () => chart().then((m) => m.BarChartPreview) },
  'donut-chart': { load: () => chart().then((m) => m.DonutChartPreview) },
  'chart-states': { load: () => chart().then((m) => m.ChartStatesPreview) },
};
