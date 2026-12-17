import { useMemo, useState } from 'react';
import { CartDrawer } from '@/components/CartDrawer';
import { CatalogToolbar } from '@/components/CatalogToolbar';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Header } from '@/components/Header';
import { HeroSection } from '@/components/HeroSection';
import { Pagination } from '@/components/Pagination';
import { ProductCard } from '@/components/ProductCard';
import { ProductModal } from '@/components/ProductModal';
import { SpecificationsSection } from '@/components/SpecificationsSection';
import { loadAppConfig } from '@config/appConfig';
import { generateCatalogRecords } from '@data/catalogGenerator';
import type {
  CartItem,
  ProductCategory,
  ProductRecord,
  SortOption,
} from '@data/types';
import { queryCatalog } from '@utils/catalogFilter';
import { formatTimingMs } from '@utils/formatters';
import {
  validatePriceInput,
  validatePriceRange,
  validateSearchQuery,
} from '@utils/validation';

function CatalogStorefront() {
  const config = useMemo(() => loadAppConfig(), []);

  const catalog = useMemo(
    () => generateCatalogRecords(config.recordCount),
    [config.recordCount],
  );

  const [searchText, setSearchText] = useState('');
  const [validQuery, setValidQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'All'>('All');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [minPriceText, setMinPriceText] = useState('');
  const [maxPriceText, setMaxPriceText] = useState('');
  const [minPrice, setMinPrice] = useState<number | null>(null);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(config.pageSize);
  const [validationError, setValidationError] = useState<string | null>(null);

  const [selectedProduct, setSelectedProduct] = useState<ProductRecord | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const handleSearchChange = (raw: string) => {
    setSearchText(raw);
    const check = validateSearchQuery(raw);
    if (!check.ok) {
      setValidationError(check.error.message);
      return;
    }
    setValidationError(null);
    setValidQuery(check.value);
    setPage(1);
  };

  const handlePriceUpdate = (nextMinRaw: string, nextMaxRaw: string) => {
    const minCheck = validatePriceInput(nextMinRaw, 'minPrice');
    if (!minCheck.ok) {
      setValidationError(minCheck.error.message);
      return;
    }
    const maxCheck = validatePriceInput(nextMaxRaw, 'maxPrice');
    if (!maxCheck.ok) {
      setValidationError(maxCheck.error.message);
      return;
    }
    const rangeCheck = validatePriceRange(minCheck.value, maxCheck.value);
    if (!rangeCheck.ok) {
      setValidationError(rangeCheck.error.message);
      return;
    }
    setValidationError(null);
    setMinPrice(rangeCheck.value.minPrice);
    setMaxPrice(rangeCheck.value.maxPrice);
    setPage(1);
  };

  const handleMinPriceChange = (raw: string) => {
    setMinPriceText(raw);
    handlePriceUpdate(raw, maxPriceText);
  };

  const handleMaxPriceChange = (raw: string) => {
    setMaxPriceText(raw);
    handlePriceUpdate(minPriceText, raw);
  };

  const handleCategoryChange = (category: ProductCategory | 'All') => {
    setSelectedCategory(category);
    setPage(1);
  };

  const handlePageSizeChange = (nextSize: number) => {
    setPageSize(nextSize);
    setPage(1);
  };

  const handleClearAll = () => {
    setSearchText('');
    setValidQuery('');
    setSelectedCategory('All');
    setSortBy('featured');
    setMinPriceText('');
    setMaxPriceText('');
    setMinPrice(null);
    setMaxPrice(null);
    setInStockOnly(false);
    setValidationError(null);
    setPage(1);
  };

  const queryResult = useMemo(
    () =>
      queryCatalog(catalog.products, {
        query: validQuery,
        category: selectedCategory,
        inStockOnly,
        minPrice,
        maxPrice,
        sortBy,
        page,
        pageSize,
      }),
    [
      catalog.products,
      validQuery,
      selectedCategory,
      inStockOnly,
      minPrice,
      maxPrice,
      sortBy,
      page,
      pageSize,
    ],
  );

  const handleAddToCart = (product: ProductRecord, quantity = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((entry) => entry.product.id === product.id);
      if (existing) {
        return prev.map((entry) =>
          entry.product.id === product.id
            ? { ...entry, quantity: Math.min(25, entry.quantity + quantity) }
            : entry,
        );
      }
      return [...prev, { product, quantity }];
    });
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (productId: number, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((entry) =>
          entry.product.id === productId
            ? { ...entry, quantity: entry.quantity + delta }
            : entry,
        )
        .filter((entry) => entry.quantity > 0),
    );
  };

  const handleRemoveItem = (productId: number) => {
    setCartItems((prev) => prev.filter((entry) => entry.product.id !== productId));
  };

  const totalBagCount = cartItems.reduce((sum, entry) => sum + entry.quantity, 0);
  const startItem =
    queryResult.totalMatches === 0
      ? 0
      : (queryResult.currentPage - 1) * queryResult.pageSize + 1;
  const endItem = Math.min(
    queryResult.totalMatches,
    queryResult.currentPage * queryResult.pageSize,
  );

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#18181B]">
      <Header
        appName={config.appName}
        cartCount={totalBagCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main>
        <HeroSection
          totalRecords={catalog.generatedCount}
          generationMs={catalog.generationMs}
          categoryCount={6}
          onBrowseCatalog={() =>
            document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
          }
        />

        <section id="catalog" className="mx-auto max-w-7xl px-6 py-12 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-[#18181B]">
                Product Archive
              </h2>
              <p className="mt-1.5 text-sm text-[#57534E] tabular-nums">
                Showing {startItem.toLocaleString()}–{endItem.toLocaleString()} of{' '}
                {queryResult.totalMatches.toLocaleString()} matching objects
                <span className="mx-2 text-[#A8A29E]" aria-hidden="true">
                  ·
                </span>
                Query executed in {formatTimingMs(queryResult.totalQueryMs)}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <CatalogToolbar
              searchText={searchText}
              onSearchChange={handleSearchChange}
              selectedCategory={selectedCategory}
              onCategoryChange={handleCategoryChange}
              sortBy={sortBy}
              onSortChange={(nextSort) => {
                setSortBy(nextSort);
                setPage(1);
              }}
              minPriceText={minPriceText}
              maxPriceText={maxPriceText}
              onMinPriceChange={handleMinPriceChange}
              onMaxPriceChange={handleMaxPriceChange}
              inStockOnly={inStockOnly}
              onInStockChange={(nextInStock) => {
                setInStockOnly(nextInStock);
                setPage(1);
              }}
              pageSize={pageSize}
              onPageSizeChange={handlePageSizeChange}
              validationError={validationError}
              onClearAll={handleClearAll}
            />
          </div>

          {queryResult.items.length === 0 ? (
            <div className="mt-8 rounded-lg border border-[#E4E2DC] bg-white p-12 text-center">
              <h3 className="font-display text-xl font-semibold text-[#18181B]">
                No matching objects found
              </h3>
              <p className="mt-2 text-sm text-[#57534E]">
                Adjust your search keywords, price bounds, or availability filter to view
                items from the {catalog.generatedCount.toLocaleString()}-record catalog.
              </p>
              <button
                type="button"
                onClick={handleClearAll}
                className="mt-6 min-h-[40px] rounded-md bg-[#18181B] px-5 py-2 text-sm font-medium text-[#F7F6F2] hover:bg-[#27272A]"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {queryResult.items.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  currency={config.currency}
                  onSelect={(item) => setSelectedProduct(item)}
                  onAddToCart={(item) => handleAddToCart(item, 1)}
                />
              ))}
            </div>
          )}

          <Pagination
            currentPage={queryResult.currentPage}
            totalPages={queryResult.totalPages}
            onPageChange={(nextPage) => {
              setPage(nextPage);
              document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        </section>

        <SpecificationsSection onSelectCategory={handleCategoryChange} />
      </main>

      <footer className="border-t border-[#E4E2DC] bg-[#F7F6F2]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-xs text-[#78716C]">
          <p>
            © 2026 {config.appName}. All rights reserved.
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            Environment: {config.environment}
          </p>
          <div className="flex items-center gap-6">
            <a href="#catalog" className="hover:text-[#18181B]">
              Catalog
            </a>
            <a href="#collections" className="hover:text-[#18181B]">
              Collections
            </a>
            <a href="#specifications" className="hover:text-[#18181B]">
              Specifications
            </a>
          </div>
        </div>
      </footer>

      <ProductModal
        product={selectedProduct}
        currency={config.currency}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        currency={config.currency}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary fallbackTitle="Catalog configuration could not be loaded">
      <CatalogStorefront />
    </ErrorBoundary>
  );
}
