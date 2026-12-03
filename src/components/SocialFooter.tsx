import { SOCIAL_LINKS, SocialPlatform } from '../config/siteContent';

function SocialIcon({ platform }: { platform: SocialPlatform }) {
  switch (platform) {
    case 'telegram':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-5 w-5 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-110"
        >
          <path d="M21.5 3.5L2.5 11.2l6.8 2.4 2.4 6.9 3.6-4.1 4.5 3.3 1.7-16.2z" />
          <path d="M9.3 13.6L21.5 3.5" />
        </svg>
      );
    case 'github':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-5 w-5 transition-transform duration-200 ease-out group-hover:scale-110 group-hover:-rotate-6"
        >
          <path d="M9 19c-4.5 1.4-4.5-2.4-6-3m12 6v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-5 w-5 transition-transform duration-200 ease-out group-hover:scale-110"
        >
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect x="2" y="9" width="4" height="12" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    case 'x':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-5 w-5 transition-transform duration-200 ease-out group-hover:scale-110 group-hover:rotate-6"
        >
          <path d="M4 4l16 16" />
          <path d="M20 4L4 20" />
        </svg>
      );
  }
}

/**
 * Minimalist footer with monochrome social icons that animate smoothly on hover.
 * Edit links in src/config/siteContent.ts.
 */
export function SocialFooter() {
  return (
    <footer className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center justify-center px-6 pb-16 pt-4">
      <nav aria-label="Social Media Links" className="flex items-center justify-center gap-4 sm:gap-5">
        {SOCIAL_LINKS.map((item) => (
          <a
            key={item.id}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.label}
            className="group relative flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-zinc-400 transition-all duration-200 ease-out hover:-translate-y-1 hover:border-white/35 hover:bg-white/[0.09] hover:text-white hover:shadow-[0_10px_28px_-6px_rgba(255,255,255,0.22)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <SocialIcon platform={item.id} />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-7 whitespace-nowrap text-xs font-medium text-zinc-300 opacity-0 translate-y-1 transition-all duration-200 ease-out group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0"
            >
              {item.label}
            </span>
          </a>
        ))}
      </nav>
    </footer>
  );
}
