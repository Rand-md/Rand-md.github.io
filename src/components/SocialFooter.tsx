import { useEffect, useRef, useState } from 'react';
import { SOCIAL_LINKS, SocialLinkItem, SocialPlatform } from '../config/siteContent';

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
    case 'discord':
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
          <path d="M18.9 7.2A13 13 0 0 0 15.6 6l-.4.8a12 12 0 0 0-6.4 0L8.4 6a13 13 0 0 0-3.3 1.2C3 10.3 2.5 13.4 2.8 16.4a13.2 13.2 0 0 0 4 2l.9-1.4a8.2 8.2 0 0 1-1.3-.6l.3-.3a9.2 9.2 0 0 0 10.6 0l.3.3c-.4.2-.8.4-1.3.6l.9 1.4a13.2 13.2 0 0 0 4-2c.4-3.5-.3-6.6-2.3-9.2Z" />
          <circle cx="9.2" cy="12.2" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="14.8" cy="12.2" r="1.2" fill="currentColor" stroke="none" />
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
    case 'tiktok':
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
          <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
        </svg>
      );
  }
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for restricted contexts
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Minimalist footer with monochrome social icons that animate smoothly on hover.
 * Supports clipboard copy-on-click (with "Copied!" tooltip) for Discord usernames.
 */
export function SocialFooter() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleSocialClick = async (item: SocialLinkItem) => {
    if (!item.copyValue) {
      return;
    }

    await copyTextToClipboard(item.copyValue);
    setCopiedId(item.id);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopiedId(null);
    }, 1800);
  };

  return (
    <footer className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center justify-center px-6 pb-16 pt-4">
      <nav aria-label="Social Media Links" className="flex items-center justify-center gap-4 sm:gap-5">
        {SOCIAL_LINKS.map((item) => {
          const isCopied = copiedId === item.id;

          return (
            <a
              key={item.id}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={item.label}
              onClick={() => void handleSocialClick(item)}
              className="group relative flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-zinc-400 transition-all duration-200 ease-out hover:-translate-y-1 hover:border-white/35 hover:bg-white/[0.09] hover:text-white hover:shadow-[0_10px_28px_-6px_rgba(255,255,255,0.22)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <SocialIcon platform={item.id} />
              <span
                aria-live={item.copyValue ? 'polite' : undefined}
                className={`pointer-events-none absolute -bottom-7 whitespace-nowrap text-xs font-medium transition-all duration-200 ease-out ${
                  isCopied
                    ? 'text-white opacity-100 translate-y-0'
                    : 'text-zinc-300 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0'
                }`}
              >
                {isCopied ? 'Copied!' : item.label}
              </span>
            </a>
          );
        })}
      </nav>
    </footer>
  );
}
