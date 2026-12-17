import { useState } from 'react';
import { HERO_BANNER_IMAGE } from '@data/catalogAssets';
import { formatTimingMs } from '@utils/formatters';

interface HeroSectionProps {
  totalRecords: number;
  generationMs: number;
  categoryCount: number;
  onBrowseCatalog: () => void;
}

export function HeroSection({
  totalRecords,
  generationMs,
  categoryCount,
  onBrowseCatalog,
}: HeroSectionProps) {
  const [heroImageError, setHeroImageError] = useState(false);

  return (
    <section id="top" className="border-b border-[#E4E2DC] bg-[#F7F6F2]">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#78716C]">
                Architectural Studio Edition · Series 2026
              </p>
              <h1 className="mt-4 max-w-xl font-display text-4xl font-semibold leading-[1.12] tracking-tight text-[#18181B] [text-wrap:balance] sm:text-5xl">
                Precision objects for quiet, enduring spaces.
              </h1>
              <p className="mt-5 max-w-md text-base leading-relaxed text-[#57534E]">
                Explore {totalRecords.toLocaleString()} indexed lighting fixtures,
                nearfield monitors, stoneware vessels, and machined desk instruments—filtered
                in real time with zero page lag.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onBrowseCatalog}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#18181B] px-6 py-2.5 text-sm font-medium text-[#F7F6F2] whitespace-nowrap shrink-0 transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18181B]"
              >
                Explore Catalog
              </button>
              <a
                href="#collections"
                className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#D6D3CD] bg-white px-5 py-2.5 text-sm font-medium text-[#18181B] whitespace-nowrap shrink-0 transition-colors hover:bg-[#EFEDE8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18181B]"
              >
                Studio Materials
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="aspect-[16/9] w-full overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#EAE6DF] lg:h-full">
              {!heroImageError ? (
                <img
                  src={HERO_BANNER_IMAGE.src}
                  alt={HERO_BANNER_IMAGE.alt}
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImageError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#EAE6DF] to-[#DCD6CA] p-8 text-center">
                  <span className="font-display text-2xl font-semibold text-[#18181B]">
                    Architectural Studio Collection
                  </span>
                  <span className="mt-2 text-sm text-[#57534E]">
                    Lighting · Audio Hardware · Ceramics · Timepieces
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-6 border-t border-[#E4E2DC] pt-8 md:grid-cols-4">
          <div>
            <p className="text-xs font-medium text-[#78716C]">Indexed Catalog</p>
            <p className="mt-1 font-mono text-2xl font-medium text-[#18181B] tabular-nums">
              {totalRecords.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#78716C]">Studio Disciplines</p>
            <p className="mt-1 font-mono text-2xl font-medium text-[#18181B] tabular-nums">
              {categoryCount}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#78716C]">Dataset Build Time</p>
            <p className="mt-1 font-mono text-2xl font-medium text-[#18181B] tabular-nums">
              {formatTimingMs(generationMs)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#78716C]">Fulfillment Dispatch</p>
            <p className="mt-1 font-mono text-2xl font-medium text-[#18181B] tabular-nums">
              24h Studio
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
