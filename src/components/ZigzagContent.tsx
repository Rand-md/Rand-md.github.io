import { useState } from 'react';
import { ZIGZAG_ROWS } from '../config/siteContent';
import { getAspectRatioClass, isVideoMediaUrl, resolveMediaSrc } from '../utils/mediaUtils';

/**
 * Main Content Block:
 * Rounded "Liquid Glass" container housing 2 alternating zigzag rows:
 * - Row 1: Text Left / Media Right
 * - Row 2: Media Left / Text Right
 * Supports static images (.webp, .avif, .png, .jpg), animated images (.webp, .gif),
 * and seamless looping videos (.mp4, .webm) configured via src/config/siteContent.ts.
 */
export function ZigzagContent() {
  const [failedMediaIds, setFailedMediaIds] = useState<Record<string, boolean>>({});
  const baseUrl = import.meta.env.BASE_URL || './';

  const markMediaFailed = (id: string) => {
    setFailedMediaIds((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  return (
    <section
      aria-label="Content Showcase"
      className="relative z-10 mx-auto w-full max-w-5xl px-4 pb-16 sm:px-6 md:pb-24"
    >
      <div className="liquid-glass-surface rounded-[28px] p-6 sm:p-10 md:rounded-[36px] md:p-14">
        <div className="flex flex-col gap-12 md:gap-16">
          {ZIGZAG_ROWS.map((row, index) => {
            const imageFirstOnDesktop = index % 2 === 1;
            const resolvedSrc = resolveMediaSrc(row.mediaSrc ?? row.imageUrl, baseUrl);
            const hasActiveMedia = Boolean(resolvedSrc) && !failedMediaIds[row.id];
            const isVideo = hasActiveMedia && isVideoMediaUrl(resolvedSrc);
            const aspectClass = getAspectRatioClass(row.mediaAspect);
            const fitClass = row.mediaFit === 'contain' ? 'object-contain' : 'object-cover';

            return (
              <article
                key={row.id}
                data-testid={`zigzag-row-${index + 1}`}
                className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-12"
              >
                {/* Text Column */}
                <div
                  className={`md:col-span-6 ${
                    imageFirstOnDesktop ? 'md:order-2' : 'md:order-1'
                  }`}
                >
                  <h2 className="text-balance text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    {row.title}
                  </h2>
                  <p className="mt-4 text-[15px] font-normal leading-[1.75] text-zinc-300 sm:text-base">
                    {row.body}
                  </p>
                </div>

                {/* Media / Fallback Placeholder Column */}
                <div
                  className={`md:col-span-6 ${
                    imageFirstOnDesktop ? 'md:order-1' : 'md:order-2'
                  }`}
                >
                  {hasActiveMedia && resolvedSrc ? (
                    <div
                      className={`${aspectClass} w-full overflow-hidden rounded-[18px] border border-white/10 bg-[#0b0b0f]/90 md:rounded-[22px]`}
                    >
                      {isVideo ? (
                        <video
                          src={resolvedSrc}
                          autoPlay
                          loop
                          muted
                          playsInline
                          preload="auto"
                          disablePictureInPicture
                          aria-label={row.imageAlt}
                          onError={() => markMediaFailed(row.id)}
                          className={`block h-full w-full border-0 outline-none ${fitClass}`}
                        />
                      ) : (
                        <img
                          src={resolvedSrc}
                          alt={row.imageAlt}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() => markMediaFailed(row.id)}
                          className={`block h-full w-full ${fitClass}`}
                        />
                      )}
                    </div>
                  ) : (
                    <div
                      role="img"
                      aria-label={row.imageAlt}
                      className={`flex ${aspectClass} w-full items-center justify-center rounded-[18px] border border-white/10 bg-[#0b0b0f]/90 md:rounded-[22px]`}
                    >
                      <span className="text-sm font-medium tracking-widest text-zinc-500">
                        {row.imageLabel}
                      </span>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
