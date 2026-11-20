import { PreviewEntry } from '../preview';

const effect = () => import('./effect-previews');
const pattern = () => import('./pattern-previews');
const showpiece = () => import('./showpiece-extra-previews');
const example = () => import('./example-previews');
const block = () => import('./block-previews');
const chart = () => import('./chart-previews');

/** Live previews added in the second round for the extras page groups. One line per page path. */
export const EXTRAS_PREVIEWS: Record<string, PreviewEntry> = {
  'fx-animate-height': { load: () => effect().then((m) => m.AnimateHeightPreview) },
  'fx-content-swap': { load: () => effect().then((m) => m.ContentSwapPreview) },
  'fx-text-loop': { load: () => effect().then((m) => m.TextLoopPreview) },
  'fx-text-shimmer': { load: () => effect().then((m) => m.TextShimmerPreview) },
  'fx-in-view': { load: () => effect().then((m) => m.InViewPreview) },
  'fx-layout': { load: () => effect().then((m) => m.LayoutPreview) },
  'fx-text-scramble': { load: () => effect().then((m) => m.TextScramblePreview) },
  'fx-pointer': { load: () => effect().then((m) => m.SpotlightPreview) },
  'fx-progressive-blur': { load: () => effect().then((m) => m.ProgressiveBlurPreview) },

  'pat-settings': { load: () => pattern().then((m) => m.SettingsPreview) },
  'pat-page-header': { load: () => pattern().then((m) => m.PageHeaderPreview) },
  'pat-save-bar': { load: () => pattern().then((m) => m.SaveBarPreview) },
  'pat-empty-state': { load: () => pattern().then((m) => m.EmptyStatePreview) },
  'pat-error-state': { load: () => pattern().then((m) => m.ErrorStatePreview) },
  'pat-not-found': { load: () => pattern().then((m) => m.NotFoundPreview) },
  'pat-onboarding': { load: () => pattern().then((m) => m.OnboardingPreview) },
  'pat-auth': { load: () => pattern().then((m) => m.AuthPreview) },
  'pat-appearance': { load: () => pattern().then((m) => m.AppearancePreview) },

  'show2-cursor': { load: () => showpiece().then((m) => m.CursorTrailPreview) },
  'show2-preloaders': { load: () => showpiece().then((m) => m.PreloadersPreview) },
  'show2-number-flow': { load: () => showpiece().then((m) => m.NumberFlowPreview) },
  'show2-motion-grid': { load: () => showpiece().then((m) => m.MotionGridPreview) },
  'show-dock': { load: () => showpiece().then((m) => m.DockPreview) },
  'show-morph-dialog': { load: () => showpiece().then((m) => m.MorphDialogPreview) },

  'ex-dashboard': { load: () => example().then((m) => m.DashboardPreview), size: 'wide' },
  'ex-settings': { load: () => example().then((m) => m.SettingsExamplePreview) },
  'ex-inbox': { load: () => example().then((m) => m.InboxPreview) },

  'blk-landing': { load: () => block().then((m) => m.LandingPreview), size: 'wide' },
  'blk-hero': { load: () => block().then((m) => m.HeroPreview), size: 'wide' },
  'blk-bento': { load: () => block().then((m) => m.BentoPreview), size: 'wide' },
  'blk-projects': { load: () => block().then((m) => m.ProjectsPreview), size: 'wide' },
  'blk-pricing': { load: () => block().then((m) => m.PricingPreview), size: 'wide' },
  'blk-social': { load: () => block().then((m) => m.SocialPreview), size: 'wide' },
  'blk-faq': { load: () => block().then((m) => m.FaqPreview), size: 'wide' },
  'blk-cta': { load: () => block().then((m) => m.CtaPreview), size: 'wide' },
  'blk-footer': { load: () => block().then((m) => m.FooterPreview), size: 'wide' },

  'chart-area': { load: () => chart().then((m) => m.AreaChartPreview), size: 'wide' },
  'chart-bar': { load: () => chart().then((m) => m.BarChartPreview) },
  'chart-donut': { load: () => chart().then((m) => m.DonutChartPreview) },
  'chart-states': { load: () => chart().then((m) => m.ChartStatesPreview) },
};
