export type ProductCategory =
  | 'Lighting'
  | 'Audio Hardware'
  | 'Ceramics & Vessels'
  | 'Timepieces'
  | 'Seating & Furniture'
  | 'Desk Instruments';

export type AvailabilityStatus = 'In Stock' | 'Limited Run' | 'Made to Order';

export type SortOption =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'rating-desc'
  | 'name-asc';

export interface ProductRecord {
  id: number;
  sku: string;
  name: string;
  category: ProductCategory;
  collection: string;
  material: string;
  dimensions: string;
  price: number;
  rating: number;
  reviewCount: number;
  availability: AvailabilityStatus;
  inStock: boolean;
  imageUrl: string;
  imageAlt: string;
  description: string;
  /** Precomputed lowercase search index for sub-5ms 15,000-record filtering */
  searchIndex: string;
}

export interface CatalogGenerationResult {
  products: ProductRecord[];
  generatedCount: number;
  generationMs: number;
}

export interface FilterCriteria {
  query: string;
  category: ProductCategory | 'All';
  inStockOnly: boolean;
  minPrice: number | null;
  maxPrice: number | null;
  sortBy: SortOption;
  page: number;
  pageSize: number;
}

export interface CatalogQueryResult {
  items: ProductRecord[];
  totalMatches: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  filterMs: number;
  sortMs: number;
  paginateMs: number;
  totalQueryMs: number;
}

export interface CartItem {
  product: ProductRecord;
  quantity: number;
}
