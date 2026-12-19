import { type PreviewEntry } from '@showcase/browse/preview';

const layout = () => import('./layout-previews');
const feedback = () => import('./feedback-previews');
const pixel = () => import('./pixel-art-previews');
const media = () => import('./media-previews');
const ai = () => import('./ai-previews');

/** Live previews added in the second round for the surfaces page groups. One line per page path. */
export const SURFACES_PREVIEWS: Record<string, PreviewEntry> = {
  'surface': { load: () => layout().then((m) => m.SurfacePreview) },
  'stack': { load: () => layout().then((m) => m.StackPreview) },
  'separator': { load: () => layout().then((m) => m.SeparatorPreview) },
  'scroll-area': { load: () => layout().then((m) => m.ScrollAreaPreview) },
  'aspect-frame': { load: () => layout().then((m) => m.AspectFramePreview) },
  'section': { load: () => layout().then((m) => m.SectionPreview) },
  'split-pane': { load: () => layout().then((m) => m.SplitPanePreview) },
  'spinner': { load: () => feedback().then((m) => m.SpinnerPreview) },
  'banner': { load: () => feedback().then((m) => m.BannerPreview) },
  'inline-alert': { load: () => feedback().then((m) => m.AlertPreview) },
  'skeleton': { load: () => feedback().then((m) => m.SkeletonPreview) },
  'status-dot': { load: () => feedback().then((m) => m.StatusDotPreview) },
  'empty-state': { load: () => feedback().then((m) => m.EmptyStatePreview) },
  'ascii-art': { load: () => pixel().then((m) => m.AsciiArtPreview) },
  'shaders': { load: () => pixel().then((m) => m.ShaderPreview) },
  'gallery': { load: () => media().then((m) => m.GalleryPreview) },
  'player': { load: () => media().then((m) => m.PlayerPreview) },
  'image': { load: () => media().then((m) => m.ImagePreview) },
  'carousel': { load: () => media().then((m) => m.CarouselPreview) },
  'lightbox': { load: () => media().then((m) => m.LightboxPreview) },
  'compare-slider': { load: () => media().then((m) => m.ComparePreview) },
  'marquee': { load: () => media().then((m) => m.MarqueePreview) },
  'video-player': { load: () => media().then((m) => m.VideoPreview) },
  'chat': { load: () => ai().then((m) => m.ChatPreview) },
  'message': { load: () => ai().then((m) => m.MessagePreview) },
  'streaming-text': { load: () => ai().then((m) => m.StreamingPreview) },
  'reasoning': { load: () => ai().then((m) => m.ReasoningPreview) },
  'suggestions': { load: () => ai().then((m) => m.SuggestionsPreview) },
};
