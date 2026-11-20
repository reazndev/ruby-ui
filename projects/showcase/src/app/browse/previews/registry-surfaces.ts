import { PreviewEntry } from '../preview';

const layout = () => import('./layout-previews');
const feedback = () => import('./feedback-previews');
const dot = () => import('./dot-previews');
const pixel = () => import('./pixel-art-previews');
const media = () => import('./media-previews');
const ai = () => import('./ai-previews');

/** Live previews added in the second round for the surfaces page groups. One line per page path. */
export const SURFACES_PREVIEWS: Record<string, PreviewEntry> = {
  'lay-card': { load: () => layout().then((m) => m.CardPreview) },
  'lay-surface': { load: () => layout().then((m) => m.SurfacePreview) },
  'lay-stack': { load: () => layout().then((m) => m.StackPreview) },
  'lay-separator': { load: () => layout().then((m) => m.SeparatorPreview) },
  'lay-scroll-area': { load: () => layout().then((m) => m.ScrollAreaPreview) },
  'lay-bento': { load: () => layout().then((m) => m.BentoPreview), size: 'wide' },
  'lay-aspect-frame': { load: () => layout().then((m) => m.AspectFramePreview) },
  'lay-section': { load: () => layout().then((m) => m.SectionPreview) },
  'ext-split-pane': { load: () => layout().then((m) => m.SplitPanePreview), size: 'wide' },
  'fb-spinner': { load: () => feedback().then((m) => m.SpinnerPreview) },
  'fb-banner': { load: () => feedback().then((m) => m.BannerPreview) },
  'fb-alert': { load: () => feedback().then((m) => m.AlertPreview) },
  'fb-skeleton': { load: () => feedback().then((m) => m.SkeletonPreview) },
  'fb-status-dot': { load: () => feedback().then((m) => m.StatusDotPreview) },
  'fb-empty-state': { load: () => feedback().then((m) => m.EmptyStatePreview) },
  'dot-text': { load: () => dot().then((m) => m.DotTextPreview) },
  'dot-progress': { load: () => dot().then((m) => m.DotProgressPreview) },
  'dot-chart': { load: () => dot().then((m) => m.DotChartPreview) },
  'dot-icons': { load: () => dot().then((m) => m.DotIconsPreview) },
  'pixel-ascii-art': { load: () => pixel().then((m) => m.AsciiArtPreview) },
  'pixel-shader': { load: () => pixel().then((m) => m.ShaderPreview) },
  'sig-gallery': { load: () => media().then((m) => m.GalleryPreview), size: 'wide' },
  'sig-player': { load: () => media().then((m) => m.PlayerPreview) },
  'media-image': { load: () => media().then((m) => m.ImagePreview) },
  'media-carousel': { load: () => media().then((m) => m.CarouselPreview) },
  'media-lightbox': { load: () => media().then((m) => m.LightboxPreview) },
  'media-compare': { load: () => media().then((m) => m.ComparePreview) },
  'media-marquee': { load: () => media().then((m) => m.MarqueePreview), size: 'wide' },
  'media-video': { load: () => media().then((m) => m.VideoPreview) },
  'media-showcase-frame': { load: () => media().then((m) => m.ShowcaseFramePreview) },
  'ai-chat': { load: () => ai().then((m) => m.ChatPreview), size: 'wide' },
  'ai-message': { load: () => ai().then((m) => m.MessagePreview) },
  'ai-streaming': { load: () => ai().then((m) => m.StreamingPreview) },
  'ai-reasoning': { load: () => ai().then((m) => m.ReasoningPreview) },
  'ai-suggestions': { load: () => ai().then((m) => m.SuggestionsPreview) },
};
