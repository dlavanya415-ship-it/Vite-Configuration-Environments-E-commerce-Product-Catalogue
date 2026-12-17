import { CATEGORY_ASSETS } from '@data/catalogAssets';
import type { ProductCategory } from '@data/types';

interface SpecificationsSectionProps {
  onSelectCategory: (category: ProductCategory) => void;
}

const FEATURED_DISCIPLINES: Array<{
  category: ProductCategory;
  summary: string;
  materialNote: string;
}> = [
  {
    category: 'Lighting',
    summary: 'Articulated task arms and linear studio bars with warm 2700K diffusion.',
    materialNote: 'Anodized aluminum, oiled brass, bead-blasted titanium',
  },
  {
    category: 'Audio Hardware',
    summary: 'Nearfield studio monitors and acoustic chambers tuned for neutral clarity.',
    materialNote: 'Oiled American walnut baffles and cast magnesium enclosures',
  },
  {
    category: 'Ceramics & Vessels',
    summary: 'Small-batch wheel-thrown and slab-built stoneware vessels for quiet interiors.',
    materialNote: 'Mineral stoneware, basalt clay, unglazed porcelain',
  },
  {
    category: 'Timepieces',
    summary: 'Mechanical field chronographs and desk regulators built for daily service.',
    materialNote: 'Grade 5 titanium cases, sapphire crystal, woven canvas',
  },
];

export function SpecificationsSection({
  onSelectCategory,
}: SpecificationsSectionProps) {
  return (
    <section id="collections" className="border-t border-[#E4E2DC] bg-white">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div id="specifications" className="lg:col-span-5">
            <p className="text-xs font-medium tracking-wide text-[#78716C]">
              Materials &amp; Provenance
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-[#18181B] [text-wrap:balance]">
              Built from raw alloys, kiln-fired clay, and solid timber.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#57534E]">
              Every item in our catalog carries a structured SKU, exact millimeter
              dimensions, and material lineage. Select any discipline to filter the
              active 15,000-record archive immediately.
            </p>
          </div>

          <div id="architecture" className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
            {FEATURED_DISCIPLINES.map((item) => {
              const bundle = CATEGORY_ASSETS[item.category];
              return (
                <div
                  key={item.category}
                  className="flex flex-col justify-between rounded-lg border border-[#E4E2DC] bg-[#FAF9F6] p-5"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <img
                        src={bundle.iconUrl}
                        alt=""
                        aria-hidden="true"
                        className="h-5 w-5 shrink-0"
                      />
                      <h3 className="text-base font-semibold text-[#18181B]">
                        {item.category}
                      </h3>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
                      {item.summary}
                    </p>
                    <p className="mt-2 text-xs text-[#78716C]">{item.materialNote}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory(item.category);
                      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="mt-4 self-start text-xs font-medium text-[#18181B] underline underline-offset-4 hover:text-[#57534E]"
                  >
                    Filter {item.category}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
