import { describe, expect, it } from 'vitest';
import { generateCatalogRecords } from '@data/catalogGenerator';
import { queryCatalog } from '@utils/catalogFilter';

describe('15,000-record catalog generation, filtering, and pagination', () => {
  it('generates exactly 15,000 deterministic product records within strict latency budget', () => {
    const firstRun = generateCatalogRecords(15_000);
    const secondRun = generateCatalogRecords(15_000);

    expect(firstRun.generatedCount).toBe(15_000);
    expect(firstRun.products).toHaveLength(15_000);
    expect(firstRun.generationMs).toBeGreaterThanOrEqual(0);
    expect(firstRun.generationMs).toBeLessThan(2000);

    expect(firstRun.products[0].sku).toBe('MRW-00001');
    expect(firstRun.products[14_999].sku).toBe('MRW-15000');
    expect(firstRun.products[42].name).toBe(secondRun.products[42].name);
    expect(firstRun.products[42].price).toBe(secondRun.products[42].price);
  });

  it('filters 15,000 records by category, search token, stock, and price range with measured timings', () => {
    const { products } = generateCatalogRecords(15_000);

    const result = queryCatalog(products, {
      query: 'walnut',
      category: 'Audio Hardware',
      inStockOnly: true,
      minPrice: 400,
      maxPrice: 1800,
      sortBy: 'price-asc',
      page: 1,
      pageSize: 24,
    });

    expect(result.totalMatches).toBeGreaterThan(0);
    expect(result.items.length).toBeLessThanOrEqual(24);
    expect(result.totalQueryMs).toBeLessThan(500);
    expect(result.filterMs).toBeGreaterThanOrEqual(0);
    expect(result.sortMs).toBeGreaterThanOrEqual(0);
    expect(result.paginateMs).toBeGreaterThanOrEqual(0);

    for (let i = 0; i < result.items.length; i += 1) {
      const item = result.items[i];
      expect(item.category).toBe('Audio Hardware');
      expect(item.inStock).toBe(true);
      expect(item.price).toBeGreaterThanOrEqual(400);
      expect(item.price).toBeLessThanOrEqual(1800);
      expect(item.searchIndex).toContain('walnut');
      if (i > 0) {
        expect(item.price).toBeGreaterThanOrEqual(result.items[i - 1].price);
      }
    }
  });

  it('handles deep pagination and clamps out-of-bounds page numbers cleanly', () => {
    const { products } = generateCatalogRecords(15_000);

    const page312 = queryCatalog(products, {
      query: '',
      category: 'All',
      inStockOnly: false,
      minPrice: null,
      maxPrice: null,
      sortBy: 'featured',
      page: 312,
      pageSize: 24,
    });

    expect(page312.totalPages).toBe(625);
    expect(page312.currentPage).toBe(312);
    expect(page312.items).toHaveLength(24);

    const clamped = queryCatalog(products, {
      query: '',
      category: 'All',
      inStockOnly: false,
      minPrice: null,
      maxPrice: null,
      sortBy: 'featured',
      page: 9999,
      pageSize: 24,
    });

    expect(clamped.currentPage).toBe(625);
    expect(clamped.items[clamped.items.length - 1].sku).toBe('MRW-15000');
  });

  it('supports exact SKU lookup across 15,000 records', () => {
    const { products } = generateCatalogRecords(15_000);

    const skuMatch = queryCatalog(products, {
      query: 'MRW-14987',
      category: 'All',
      inStockOnly: false,
      minPrice: null,
      maxPrice: null,
      sortBy: 'featured',
      page: 1,
      pageSize: 24,
    });

    expect(skuMatch.totalMatches).toBe(1);
    expect(skuMatch.items[0].sku).toBe('MRW-14987');
  });
});
