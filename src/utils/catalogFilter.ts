import type {
  CatalogQueryResult,
  FilterCriteria,
  ProductRecord,
} from '@data/types';
import {
  validatePaginationBounds,
  validatePriceRange,
  validateSearchQuery,
} from '@utils/validation';

/**
 * Filters, sorts, and paginates up to 50,000 product records in memory
 * with granular performance.now() timing instrumentation.
 */
export function queryCatalog(
  products: readonly ProductRecord[],
  criteria: FilterCriteria,
): CatalogQueryResult {
  const totalStart = performance.now();

  const queryCheck = validateSearchQuery(criteria.query);
  if (!queryCheck.ok) {
    throw queryCheck.error;
  }

  const priceCheck = validatePriceRange(criteria.minPrice, criteria.maxPrice);
  if (!priceCheck.ok) {
    throw priceCheck.error;
  }

  const pageCheck = validatePaginationBounds(criteria.page, criteria.pageSize);
  if (!pageCheck.ok) {
    throw pageCheck.error;
  }

  const normalizedQuery = queryCheck.value.toLowerCase();
  const tokens = normalizedQuery.length > 0 ? normalizedQuery.split(/\s+/) : [];
  const filterStart = performance.now();

  const filtered: ProductRecord[] = [];
  for (let i = 0; i < products.length; i += 1) {
    const item = products[i];

    if (criteria.category !== 'All' && item.category !== criteria.category) {
      continue;
    }
    if (criteria.inStockOnly && !item.inStock) {
      continue;
    }
    if (criteria.minPrice !== null && item.price < criteria.minPrice) {
      continue;
    }
    if (criteria.maxPrice !== null && item.price > criteria.maxPrice) {
      continue;
    }
    if (tokens.length > 0) {
      let allMatch = true;
      for (let t = 0; t < tokens.length; t += 1) {
        if (!item.searchIndex.includes(tokens[t])) {
          allMatch = false;
          break;
        }
      }
      if (!allMatch) {
        continue;
      }
    }

    filtered.push(item);
  }
  const filterMs = performance.now() - filterStart;

  const sortStart = performance.now();
  if (criteria.sortBy === 'price-asc') {
    filtered.sort((a, b) => a.price - b.price || a.id - b.id);
  } else if (criteria.sortBy === 'price-desc') {
    filtered.sort((a, b) => b.price - a.price || a.id - b.id);
  } else if (criteria.sortBy === 'rating-desc') {
    filtered.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
  } else if (criteria.sortBy === 'name-asc') {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }
  const sortMs = performance.now() - sortStart;

  const paginateStart = performance.now();
  const totalMatches = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalMatches / criteria.pageSize));
  const currentPage = Math.min(criteria.page, totalPages);
  const startIndex = (currentPage - 1) * criteria.pageSize;
  const items = filtered.slice(startIndex, startIndex + criteria.pageSize);
  const paginateMs = performance.now() - paginateStart;

  const totalQueryMs = performance.now() - totalStart;

  return {
    items,
    totalMatches,
    totalPages,
    currentPage,
    pageSize: criteria.pageSize,
    filterMs,
    sortMs,
    paginateMs,
    totalQueryMs,
  };
}
