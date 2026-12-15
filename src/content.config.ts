import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { TRACK_IDS } from './tracks';

/** Shared so the entry mark and the citation mark can never drift apart. */
const MARKS = [
  'grid',
  'distribution',
  'network',
  'bars',
  'fork',
  'lines',
  'contour',
  'virus',
  'vessels',
  'microbe',
  'sigma',
  'satellite',
] as const;

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
    repo: z.url().optional(),
    tags: z.array(z.string()).default([]),
    /**
     * Which of the two tracks this post belongs to. Required with no default:
     * a post that has not been deliberately assigned should fail the build
     * rather than land silently in whichever column happens to be first.
     */
    track: z.enum(TRACK_IDS),
    /** Chooses the data-mark drawn beside the entry. See src/components/Mark.astro. */
    mark: z.enum(MARKS).default('lines'),
    /**
     * The publication a post is written around, rendered as a reference block
     * at the foot of the article. `url` is optional so a citation can go in
     * before the proceedings link exists.
     */
    paper: z
      .object({
        title: z.string(),
        authors: z.string().optional(),
        venue: z.string(),
        year: z.number().int().optional(),
        /**
         * Either an absolute URL, or a root-relative path to a copy served
         * from this site. The second form exists because a PDF hosted here is
         * rendered by the browser, whereas GitHub serves raw files as
         * `application/octet-stream` and every browser downloads them instead.
         */
        url: z
          .union([z.url(), z.string().regex(/^\/[^\s]*$/, 'must be a root-relative path')])
          .optional(),
        /** A recorded talk about the same work, listed under the paper link. */
        talk: z.url().optional(),
        /**
         * Overrides the block's default "Publication" header. Most posts are
         * written around something that went through peer review and this is
         * accurate as-is — but a seminar paper, a thesis chapter, or a
         * preprint is not a publication, and labelling it one overstates its
         * provenance. Set this whenever the default would be inaccurate.
         */
        label: z.string().optional(),
        mark: z.enum(MARKS).default('lines'),
      })
      .optional(),
    /**
     * Manual position in the listings, lowest first. Pinned posts are placed
     * above every unpinned one, which then follow newest-first as before.
     *
     * This exists because `date` has to do two jobs at once — say when the
     * work happened, and decide what a reader sees first. The ELBO post is
     * dated to its 2021 seminar paper and would otherwise sink below every
     * unwritten stub. Pin the handful worth leading with; leave the rest
     * alone.
     */
    pin: z.number().int().optional(),
    /**
     * Names an interactive figure to render at the head of the post. A `z.enum`
     * rather than a free string so a typo fails the build instead of silently
     * rendering nothing — the post template maps these names to components.
     */
    viz: z.enum(['agent-leap']).optional(),
    /**
     * A banner above the title for something the reader should know before
     * reading, e.g. that the paper behind the post is still under review.
     */
    notice: z.object({ label: z.string(), text: z.string() }).optional(),
    /** Optional short status shown in the entry meta, e.g. "collecting data". */
    status: z.string().optional(),
    /** Optional kind label shown in the entry meta, e.g. "Project", "Publication". */
    kind: z.string().optional(),
    /**
     * Keeps an entry out of every listing AND stops its page being built, so
     * there is no unlisted-but-reachable URL for a search engine to find.
     */
    hidden: z.boolean().default(false),
  }),
});

export const collections = { blog };
