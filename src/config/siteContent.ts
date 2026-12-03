/**
 * ============================================================================
 * SITE CONTENT CONFIGURATION
 * ============================================================================
 * Edit this file to customize all copy, placeholder images, and social links
 * without touching component layout or animation logic.
 */

export interface HeroContent {
  /** Primary oversized hero heading (rendered in DOM + particle canvas) */
  title: string;
  /** Secondary centered subheading directly beneath the hero title */
  subtitle: string;
}

export interface ZigzagRowItem {
  id: string;
  /** Section heading for this zigzag row */
  title: string;
  /** Body paragraph (replace Lorem Ipsum with your own text) */
  body: string;
  /** Label shown inside the placeholder block when no imageUrl is provided */
  imageLabel: string;
  /**
   * Optional real image path or URL.
   * Leave undefined to render the dark "image" placeholder block.
   * Example: "/images/project-one.jpg"
   */
  imageUrl?: string;
  /** Accessible alt description used once imageUrl is set */
  imageAlt: string;
}

export type SocialPlatform = 'telegram' | 'github' | 'linkedin' | 'x';

export interface SocialLinkItem {
  id: SocialPlatform;
  /** Accessible label and hover tooltip text */
  label: string;
  /** Replace "#" or placeholder URLs with your real profile links */
  href: string;
}

/** 1. HERO TEXT — Change title and subtitle here */
export const HERO_CONTENT: HeroContent = {
  title: 'TEXT',
  subtitle: 'text',
};

/** 2. ZIGZAG CONTENT ROWS — Edit titles, Lorem Ipsum text, or add imageUrl */
export const ZIGZAG_ROWS: ZigzagRowItem[] = [
  {
    id: 'section-one',
    title: 'Lorem Ipsum Dolor',
    body: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
    imageLabel: 'image',
    imageUrl: undefined,
    imageAlt: 'Showcase visual placeholder one',
  },
  {
    id: 'section-two',
    title: 'Consectetur Adipiscing',
    body: 'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
    imageLabel: 'image',
    imageUrl: undefined,
    imageAlt: 'Showcase visual placeholder two',
  },
];

/** 3. FOOTER SOCIAL LINKS — Update href values with your social media URLs */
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
