import type { ImageMetadata } from 'astro';
import type { TrackId } from './tracks';
import type { MarkName } from './components/Mark.astro';
import avalancheThumb from './assets/thumbs/avalanche-radar.png';
import miscalibrationThumb from './assets/thumbs/hidden-miscalibration.png';

/**
 * Everything the landing page shows that is not derived from the posts
 * themselves. Edit here when the status changes.
 */

/** The "Happening right now" box. Plain text unless there is a page to link. */
export const NOW: { label: string; text: string; href?: string }[] = [
  { label: 'Working on', text: 'Detecting avalanches in Sentinel-1 radar images' },
  {
    label: 'Under review',
    text: 'A screen for hidden miscalibration, MIDL 2027',
    href: '/writing/hidden-miscalibration/',
  },
  {
    label: 'Writing',
    text: 'What diagnostic AI models can teach us about risk-taking in the mountains',
  },
];

/**
 * The "Latest" cards. A card either points at a published post by id, or
 * carries its own text for work whose write-up is not out yet, linking to a
 * holding page that says so.
 */
export type Featured =
  | { post: string; thumb: ImageMetadata }
  | {
      title: string;
      summary: string;
      kind: string;
      status: string;
      href: string;
      /** Listed on this topic page too, with this mark. */
      track: TrackId;
      mark: MarkName;
      thumb: ImageMetadata;
      /** Attribution for the image, required by its data licences. */
      credit: string;
    };

export const FEATURED: Featured[] = [
  {
    title: 'Detecting avalanches in Sentinel-1 radar',
    summary:
      'Free satellite radar sees the Alps every few days, through clouds and at night, but most of what changes in its images is noise and snow. A project update on how I want to model that change away to find avalanches is coming this week.',
    kind: 'Project',
    status: 'work in progress',
    href: '/avalanche/',
    track: 'data-science',
    mark: 'contour',
    thumb: avalancheThumb,
    credit:
      'Image: contains modified Copernicus Sentinel data (2018); avalanche outlines © SLF, ODbL.',
  },
  { post: 'hidden-miscalibration', thumb: miscalibrationThumb },
];

/**
 * Order of the list under "Latest". The shorter pieces on working with
 * language models sit in the middle rather than at either end. Posts not
 * named here follow, newest first.
 */
export const HOME_ORDER = [
  'well-calibrated-predictors',
  'benchmarking-retinal-vessel-segmentation',
  'vae-loss-statistical-dependencies',
  'microbiome-project',
  'what-is-good-context',
  'ask-the-preceding-question',
  'agent-leap',
  'covid-incidence-biases',
  'splitting-a-latent-space-on-purpose',
];
