import { MediaAspectRatio, MediaFit } from '../utils/mediaUtils';

/**
 * ============================================================================
 * SITE CONTENT CONFIGURATION — "My Bio"
 * ============================================================================
 * Edit this file to personalize your hero text, bio paragraphs, media files,
 * and social links without modifying any layout or animation code.
 *
 * HOW TO ADD MEDIA FILES:
 * 1. Upload your file into the `public/media/` folder (supports static
 *    `.webp`, `.avif`, `.png`, `.jpg` and animated `.webp`, `.gif`, `.mp4`, `.webm`).
 * 2. Set `mediaSrc` below to `'media/your-filename.ext'` (e.g. `'media/demo.mp4'`).
 * 3. Optional: Set `mediaFit: 'contain'` if you want the full artwork visible
 *    without cropping, or `'cover'` (default) to fill the rounded frame edge-to-edge.
 * 4. Optional: Set `mediaAspect` to `'4/3'` (default), `'16/9'`, `'1/1'`, or `'3/4'`.
 */

export interface HeroContent {
  /** Primary oversized hero heading (rendered in DOM + particle canvas) */
  title: string;
  /** Secondary centered subheading directly beneath the hero title */
  subtitle: string;
}

export interface ZigzagRowItem {
  id: string;
  /** Section heading for this bio row */
  title: string;
  /** Bio paragraph — replace Lorem Ipsum with your own story */
  body: string;
  /** Placeholder text shown inside the dark box when no mediaSrc is set */
  imageLabel: string;
  /**
   * Media filename inside `public/media/` (e.g. 'media/portrait.webp', 'media/reel.mp4')
   * or an external URL. Leave `undefined` to display the dark placeholder box.
   */
  mediaSrc?: string;
  /** Backward-compatible alias for mediaSrc */
  imageUrl?: string;
  /** Controls cropping inside the frame: 'cover' (fill) or 'contain' (full artwork) */
  mediaFit?: MediaFit;
  /** Frame aspect ratio: '4/3' | '16/9' | '1/1' | '3/4' */
  mediaAspect?: MediaAspectRatio;
  /** Accessible alt / aria description for screen readers */
  imageAlt: string;
}

export type SocialPlatform = 'telegram' | 'github' | 'linkedin' | 'x';

export interface SocialLinkItem {
  id: SocialPlatform;
  /** Accessible label and hover tooltip text */
  label: string;
  /** Paste your full profile URL here */
  href: string;
}

/** 1. HERO TEXT — Paste your name, handle, or headline and subheading here */
export const HERO_CONTENT: HeroContent = {
  title: 'TEXT',
  subtitle: 'text',
};

/** 2. BIO ZIGZAG ROWS — Paste your bio headings, paragraphs, and media filenames here */
export const ZIGZAG_ROWS: ZigzagRowItem[] = [
  {
    id: 'section-one',
    title: 'Lorem Ipsum Dolor',
    body: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
    imageLabel: 'image',
    mediaSrc: undefined, // Example: 'media/avatar.webp' or 'media/intro-loop.mp4'
    mediaFit: 'cover',
    mediaAspect: '4/3',
    imageAlt: 'Bio showcase media one',
  },
  {
    id: 'section-two',
    title: 'Consectetur Adipiscing',
    body: 'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
    imageLabel: 'image',
    mediaSrc: undefined, // Example: 'media/showcase.avif' or 'media/demo.webm'
    mediaFit: 'cover',
    mediaAspect: '4/3',
    imageAlt: 'Bio showcase media two',
  },
];

/** 3. FOOTER SOCIAL LINKS — Paste your real Telegram, GitHub, LinkedIn, and X links here */
export const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'telegram',
    label: 'Telegram',
    href: 'https://t.me/username',
  },
  {
    id: 'github',
    label: 'GitHub',
    href: 'https://github.com/username',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    href: 'https://linkedin.com/in/username',
  },
  {
    id: 'x',
    label: 'X',
    href: 'https://x.com/username',
  },
];
