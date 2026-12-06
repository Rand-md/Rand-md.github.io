export type MediaFit = 'cover' | 'contain';
export type MediaAspectRatio = '4/3' | '16/9' | '1/1' | '3/4';

/**
 * Returns true if the media path points to a looping HTML5 video format (.mp4 or .webm).
 */
export function isVideoMediaUrl(src?: string): boolean {
  if (!src) return false;
  const clean = src.split(/[?#]/)[0].trim().toLowerCase();
  return clean.endsWith('.mp4') || clean.endsWith('.webm');
}

/**
 * Resolves local media paths (e.g. "media/clip.mp4", "./media/clip.mp4", "/media/clip.mp4")
 * against Vite's BASE_URL so assets load reliably both locally and on GitHub Pages subpaths.
 */
export function resolveMediaSrc(mediaPath?: string, baseUrl: string = './'): string | undefined {
  if (!mediaPath) return undefined;
  const trimmed = mediaPath.trim();
  if (!trimmed) return undefined;

  if (/^(https?:)?\/\//i.test(trimmed) || /^(data:|blob:)/i.test(trimmed)) {
    return trimmed;
  }

  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const cleanRelative = trimmed.replace(/^\.?\//, '');
  return `${normalizedBase}${cleanRelative}`;
}

export function getAspectRatioClass(aspect?: MediaAspectRatio): string {
  switch (aspect) {
    case '16/9':
      return 'aspect-video';
    case '1/1':
      return 'aspect-square';
    case '3/4':
      return 'aspect-[3/4]';
    case '4/3':
    default:
      return 'aspect-[4/3]';
  }
}
