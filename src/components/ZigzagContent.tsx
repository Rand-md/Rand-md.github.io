import { ZIGZAG_ROWS } from '../config/siteContent';

/**
 * Main Content Block:
 * Rounded "Liquid Glass" container housing 2 alternating zigzag rows:
 * - Row 1: Text Left / Image Right
 * - Row 2: Image Left / Text Right
 * Replace placeholder text and images via src/config/siteContent.ts.
 */
export function ZigzagContent() {
  return (
    <section
      aria-label="Content Showcase"
      className="relative z-10 mx-auto w-full max-w-5xl px-4 pb-16 sm:px-6 md:pb-24"
    >
      <div className="liquid-glass-surface rounded-[28px] p-6 sm:p-10 md:rounded-[36px] md:p-14">
        <div className="flex flex-col gap-12 md:gap-16">
          {ZIGZAG_ROWS.map((row, index) => {
            const imageFirstOnDesktop = index % 2 === 1;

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

                {/* Image / Placeholder Column */}
                <div
                  className={`md:col-span-6 ${
                    imageFirstOnDesktop ? 'md:order-1' : 'md:order-2'
                  }`}
                >
                  {row.imageUrl ? (
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-[18px] border border-white/10 bg-[#0b0b0f] md:rounded-[22px]">
                      <img
                        src={row.imageUrl}
                        alt={row.imageAlt}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div
                      role="img"
                      aria-label={row.imageAlt}
                      className="flex aspect-[4/3] w-full items-center justify-center rounded-[18px] border border-white/10 bg-[#0b0b0f]/90 md:rounded-[22px]"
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
