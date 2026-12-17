import { AlertCircle, Search, X } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '@data/catalogGenerator';
import type { ProductCategory, SortOption } from '@data/types';

interface CatalogToolbarProps {
  searchText: string;
  onSearchChange: (value: string) => void;
  selectedCategory: ProductCategory | 'All';
  onCategoryChange: (category: ProductCategory | 'All') => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  minPriceText: string;
  maxPriceText: string;
  onMinPriceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
  inStockOnly: boolean;
  onInStockChange: (value: boolean) => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  validationError: string | null;
  onClearAll: () => void;
}

export function CatalogToolbar({
  searchText,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
  minPriceText,
  maxPriceText,
  onMinPriceChange,
  onMaxPriceChange,
  inStockOnly,
  onInStockChange,
  pageSize,
  onPageSizeChange,
  validationError,
  onClearAll,
}: CatalogToolbarProps) {
  const hasActiveFilters =
    searchText !== '' ||
    selectedCategory !== 'All' ||
    minPriceText !== '' ||
    maxPriceText !== '' ||
    inStockOnly ||
    sortBy !== 'featured';

  return (
    <div className="space-y-4 rounded-lg border border-[#E4E2DC] bg-white p-5">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <label htmlFor="catalog-search" className="block text-xs font-medium text-[#57534E]">
            Search by SKU, name, collection, or material
          </label>
          <div className="relative mt-1.5">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]"
              aria-hidden="true"
            />
            <input
              id="catalog-search"
              type="text"
              value={searchText}
              onChange={(e) => onSearchChange(e.target.value)}
              maxLength={100}
              placeholder="e.g. Walnut, MRW-00420, Titanium"
              aria-invalid={validationError ? 'true' : 'false'}
              className="min-h-[42px] w-full rounded-md border border-[#D6D3CD] bg-[#FAF9F6] py-2 pl-9 pr-9 text-sm text-[#18181B] placeholder:text-[#A8A29E] focus:border-[#18181B] focus:bg-white focus:outline-none"
            />
            {searchText !== '' && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search query"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#78716C] hover:text-[#18181B]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:col-span-3">
          <div>
            <label htmlFor="price-min" className="block text-xs font-medium text-[#57534E]">
              Min Price
            </label>
            <input
              id="price-min"
              type="text"
              inputMode="decimal"
              value={minPriceText}
              onChange={(e) => onMinPriceChange(e.target.value)}
              placeholder="0"
              className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D6D3CD] bg-[#FAF9F6] px-3 py-2 font-mono text-sm text-[#18181B] tabular-nums placeholder:text-[#A8A29E] focus:border-[#18181B] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="price-max" className="block text-xs font-medium text-[#57534E]">
              Max Price
            </label>
            <input
              id="price-max"
              type="text"
              inputMode="decimal"
              value={maxPriceText}
              onChange={(e) => onMaxPriceChange(e.target.value)}
              placeholder="2500"
              className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D6D3CD] bg-[#FAF9F6] px-3 py-2 font-mono text-sm text-[#18181B] tabular-nums placeholder:text-[#A8A29E] focus:border-[#18181B] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:col-span-4">
          <div>
            <label htmlFor="catalog-sort" className="block text-xs font-medium text-[#57534E]">
              Sort Order
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D6D3CD] bg-[#FAF9F6] px-3 py-2 text-sm text-[#18181B] focus:border-[#18181B] focus:bg-white focus:outline-none"
            >
              <option value="featured">Featured Order</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Highest Rated</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
          </div>
          <div>
            <label htmlFor="catalog-page-size" className="block text-xs font-medium text-[#57534E]">
              Per Page
            </label>
            <select
              id="catalog-page-size"
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="mt-1.5 min-h-[42px] w-full rounded-md border border-[#D6D3CD] bg-[#FAF9F6] px-3 py-2 font-mono text-sm text-[#18181B] tabular-nums focus:border-[#18181B] focus:bg-white focus:outline-none"
            >
              <option value={12}>12</option>
              <option value={24}>24</option>
              <option value={48}>48</option>
              <option value={96}>96</option>
            </select>
          </div>
        </div>
      </div>

      {validationError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-md border border-[#DC2626]/30 bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#991B1B]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{validationError}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#EFEDE8] pt-4">
        <div
          role="tablist"
          aria-label="Product categories"
          className="flex flex-wrap items-center gap-1.5 rounded-md bg-[#F2F0EA] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'All'}
            onClick={() => onCategoryChange('All')}
            className={`min-h-[36px] rounded px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              selectedCategory === 'All'
                ? 'bg-white text-[#18181B] shadow-xs'
                : 'text-[#57534E] hover:text-[#18181B]'
            }`}
          >
            All Disciplines
          </button>
          {PRODUCT_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category}
              onClick={() => onCategoryChange(category)}
              className={`min-h-[36px] rounded px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                selectedCategory === category
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#57534E] hover:text-[#18181B]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 text-sm text-[#57534E]">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => onInStockChange(e.target.checked)}
              className="h-4 w-4 rounded border-[#D6D3CD] accent-[#18181B]"
            />
            <span className="whitespace-nowrap">Ready to ship only</span>
          </label>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearAll}
              className="min-h-[36px] text-xs font-medium text-[#18181B] underline underline-offset-4 whitespace-nowrap shrink-0 hover:text-[#57534E]"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
