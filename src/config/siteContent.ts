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
   * Media filename inside `public/media/` (e.g. 'media/monster.mp4', 'media/ally.mp4')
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

export type SocialPlatform = 'telegram' | 'discord' | 'github' | 'tiktok';

export interface SocialLinkItem {
  id: SocialPlatform;
  /** Accessible label and hover tooltip text */
  label: string;
  /** Paste your full profile URL here */
  href: string;
  /** Optional text copied to clipboard on click (shows a brief "Copied!" tooltip) */
  copyValue?: string;
}

/** 1. HERO TEXT — Personalized Russian greeting & subheading */
export const HERO_CONTENT: HeroContent = {
  title: 'Привет :3',
  subtitle: 'Рад встрече! А ты?',
};

/** 2. BIO ZIGZAG ROWS — Personalized media loops with editable bio text */
export const ZIGZAG_ROWS: ZigzagRowItem[] = [
  {
    id: 'section-one',
    title: 'Кто я?',
    body: 'Привет! Я Rand - начинающий 3D-художник, который сейчас учится и прокачивает свои навыки в создании объемных сцен и анимации. Больше всего в людях ценю открытость и дружелюбие, люблю теплоту в общении.',
    imageLabel: 'image',
    mediaSrc: 'media/ally.mp4',
    mediaFit: 'cover',
    mediaAspect: '4/3',
    imageAlt: 'Ally looping showcase animation',
  },
  {
    id: 'section-two',
    title: 'Чем занимаюсь?',
    body: 'Моделирую, настраиваю материалы, делаю рендеры и зацикленные анимации в Blender. Немного шарю в Unity, проектов пока не релизил. Ищу друзей, единомышленников и тиммейтов, чтобы вместе учиться, обмениваться опытом и пилить крутые штуки. Буду рад пообщаться по ссылкам ниже!',
    imageLabel: 'image',
    mediaSrc: 'media/monster.mp4',
    mediaFit: 'cover',
    mediaAspect: '4/3',
    imageAlt: 'Monster looping showcase animation',
  },
];

/** 3. FOOTER SOCIAL LINKS — Telegram, Discord (copy on click), GitHub, and TikTok */
export const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'telegram',
    label: 'Telegram (@RandTG)',
    href: 'https://t.me/RandTG',
  },
  {
    id: 'discord',
    label: 'Discord: rand_zxc',
    href: 'https://discord.com/users/rand_zxc',
    copyValue: 'rand_zxc',
  },
  {
    id: 'github',
    label: 'GitHub (Rand-md)',
    href: 'https://github.com/Rand-md',
  },
  {
    id: 'tiktok',
    label: 'TikTok (@rand_az)',
    href: 'https://www.tiktok.com/@rand_az',
  },
];
