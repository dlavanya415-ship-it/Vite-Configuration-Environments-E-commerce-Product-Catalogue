import { CATEGORY_ASSETS } from '@data/catalogAssets';
import type {
  AvailabilityStatus,
  CatalogGenerationResult,
  ProductCategory,
  ProductRecord,
} from '@data/types';
import { validateRecordCountBound } from '@utils/validation';

export const PRODUCT_CATEGORIES: readonly ProductCategory[] = [
  'Lighting',
  'Audio Hardware',
  'Ceramics & Vessels',
  'Timepieces',
  'Seating & Furniture',
  'Desk Instruments',
] as const;

const COLLECTIONS: Record<ProductCategory, readonly string[]> = {
  Lighting: ['Kestrel Task', 'Halcyon Linear', 'Atelier Cantilever', 'Solvay Pendant', 'Nordic Pivot'],
  'Audio Hardware': ['Auralis Reference', 'Monolith Studio', 'Baffle Series', 'Harmonic Nearfield', 'Chamber Tube'],
  'Ceramics & Vessels': ['Limestone Kiln', 'Basalt Form', 'Honed Clay', 'Ash Glaze', 'Monochrome Plinth'],
  Timepieces: ['Meridian Field', 'Calibre 04', 'Chronos Titanium', 'Datum Automatic', 'Observatory Mono'],
  'Seating & Furniture': ['Joinery Series', 'Trestle Studio', 'Copenhagen Oak', 'Cantilever Frame', 'Drafting Bench'],
  'Desk Instruments': ['Vernier Brass', 'Datum Scale', 'Draftsman Rule', 'Machined Weight', 'Studio Compass'],
};

const MATERIALS: Record<ProductCategory, readonly string[]> = {
  Lighting: ['Brushed Aluminum', 'Bead-Blasted Titanium', 'Oiled Brass', 'Matte Powder Steel'],
  'Audio Hardware': ['Anodized Aluminum & Walnut', 'Cast Magnesium & Oak', 'Brushed Slate & Ash'],
  'Ceramics & Vessels': ['Raw Mineral Stoneware', 'Kiln-Fired Basalt Clay', 'Unglazed Porcelain'],
  Timepieces: ['Grade 5 Titanium', 'Bead-Blasted 316L Steel', 'Hardened PVD Steel'],
  'Seating & Furniture': ['European White Oak', 'Smoked Ash & Linen', 'Solid Walnut & Saddle Leather'],
  'Desk Instruments': ['C36000 Machined Brass', 'Tool Steel & Anodized Alloy', 'Solid Stainless & Cork'],
};

const ADJECTIVES = [
  'Modular',
  'Cantilevered',
  'Articulated',
  'Monolithic',
  'Precision',
  'Architectural',
  'Honed',
  'Balanced',
  'Fluted',
  'Tapered',
  'Counterweighted',
  'Turned',
] as const;

const NOUNS: Record<ProductCategory, readonly string[]> = {
  Lighting: ['Task Lamp', 'Desk Sconce', 'Linear Bar', 'Reading Arm', 'Studio Floor Light'],
  'Audio Hardware': ['Monitor Pair', 'Bookshelf Speaker', 'Desktop DAC', 'Acoustic Wedge', 'Preamp Unit'],
  'Ceramics & Vessels': ['Sculpted Vessel', 'Plinth Bowl', 'Architectural Vase', 'Incense Tray', 'Carafe Set'],
  Timepieces: ['Field Watch', 'GMT Chronograph', 'Desk Clock', 'Regulator Watch', 'Navigator 38'],
  'Seating & Furniture': ['Lounge Chair', 'Studio Stool', 'Side Table', 'Drafting Bench', 'Reading Seat'],
  'Desk Instruments': ['Vernier Caliper', 'Architect Scale', 'Paperweight Block', 'Pen Rest', 'Divider Set'],
};

const DIMENSIONS: Record<ProductCategory, readonly string[]> = {
  Lighting: ['420 × 140 × 480 mm', '560 × 160 × 510 mm', '320 × 120 × 390 mm'],
  'Audio Hardware': ['280 × 185 × 240 mm', '340 × 210 × 265 mm', '210 × 150 × 190 mm'],
  'Ceramics & Vessels': ['160 × 160 × 240 mm', '240 × 240 × 95 mm', '140 × 140 × 310 mm'],
  Timepieces: ['39 mm case × 9.8 mm', '41 mm case × 10.4 mm', '37 mm case × 8.9 mm'],
  'Seating & Furniture': ['610 × 580 × 765 mm', '480 × 420 × 460 mm', '540 × 520 × 740 mm'],
  'Desk Instruments': ['150 × 42 × 6 mm', '220 × 30 × 12 mm', '110 × 65 × 18 mm'],
};

const PRICE_BANDS: Record<ProductCategory, { min: number; span: number }> = {
  Lighting: { min: 190, span: 680 },
  'Audio Hardware': { min: 340, span: 1850 },
  'Ceramics & Vessels': { min: 65, span: 290 },
  Timepieces: { min: 420, span: 1980 },
  'Seating & Furniture': { min: 480, span: 1950 },
  'Desk Instruments': { min: 48, span: 240 },
};

function createMulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates a deterministic catalog of `recordCount` products (default 15,000)
 * and measures execution latency with `performance.now()`.
 */
export function generateCatalogRecords(
  recordCount: number,
  seed = 20260415,
): CatalogGenerationResult {
  const countCheck = validateRecordCountBound(recordCount);
  if (!countCheck.ok) {
    throw countCheck.error;
  }

  const startMs = performance.now();
  const nextRand = createMulberry32(seed);
  const products: ProductRecord[] = new Array(recordCount);

  for (let i = 0; i < recordCount; i += 1) {
    const categoryIndex = i % PRODUCT_CATEGORIES.length;
    const category = PRODUCT_CATEGORIES[categoryIndex];
    const collections = COLLECTIONS[category];
    const materials = MATERIALS[category];
    const nouns = NOUNS[category];
    const dims = DIMENSIONS[category];
    const band = PRICE_BANDS[category];
    const asset = CATEGORY_ASSETS[category];

    const collection = collections[Math.floor(nextRand() * collections.length)];
    const material = materials[Math.floor(nextRand() * materials.length)];
    const adjective = ADJECTIVES[Math.floor(nextRand() * ADJECTIVES.length)];
    const noun = nouns[Math.floor(nextRand() * nouns.length)];
    const dimensions = dims[Math.floor(nextRand() * dims.length)];

    const editionNum = String((i % 99) + 1).padStart(2, '0');
    const sku = `MRW-${String(i + 1).padStart(5, '0')}`;
    const name = `${collection} ${adjective} ${noun} No. ${editionNum}`;

    const price = Math.round((band.min + nextRand() * band.span) / 5) * 5;
    const rating = Number((4.1 + nextRand() * 0.9).toFixed(1));
    const reviewCount = 4 + Math.floor(nextRand() * 240);

    const stockRoll = nextRand();
    let availability: AvailabilityStatus = 'In Stock';
    if (stockRoll > 0.86) {
      availability = 'Made to Order';
    } else if (stockRoll > 0.68) {
      availability = 'Limited Run';
    }
    const inStock = availability !== 'Made to Order';

    const description = `Engineered in ${material.toLowerCase()} for studio and residential interiors. Part of the ${collection} series (${dimensions}).`;

    const searchIndex = `${sku} ${name} ${category} ${collection} ${material} ${availability}`.toLowerCase();

    products[i] = {
      id: i + 1,
      sku,
      name,
      category,
      collection,
      material,
      dimensions,
      price,
      rating,
      reviewCount,
      availability,
      inStock,
      imageUrl: asset.imageUrl,
      imageAlt: `${name} — ${asset.imageAlt}`,
      description,
      searchIndex,
    };
  }

  const generationMs = performance.now() - startMs;

  return {
    products,
    generatedCount: recordCount,
    generationMs,
  };
}
