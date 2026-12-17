import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const getVisiblePages = (): Array<number | 'ellipsis'> => {
    const pages: Array<number | 'ellipsis'> = [];
    if (totalPages <= 7) {
      for (let p = 1; p <= totalPages; p += 1) {
        pages.push(p);
      }
      return pages;
    }

    pages.push(1);
    if (currentPage > 3) {
      pages.push('ellipsis');
    }

    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    for (let p = start; p <= end; p += 1) {
      pages.push(p);
    }

    if (currentPage < totalPages - 2) {
      pages.push('ellipsis');
    }
    pages.push(totalPages);
    return pages;
  };

  const visiblePages = getVisiblePages();

  return (
    <nav
      aria-label="Catalog pagination"
      className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E2DC] pt-6"
    >
      <p className="text-sm text-[#57534E] tabular-nums">
        Page {currentPage.toLocaleString()} of {totalPages.toLocaleString()}
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage <= 1}
          aria-label="Previous page"
          className="inline-flex min-h-[40px] items-center gap-1 rounded-md border border-[#D6D3CD] bg-white px-3 py-2 text-xs font-medium text-[#18181B] whitespace-nowrap shrink-0 transition-colors hover:bg-[#EFEDE8] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>Previous</span>
        </button>

        <div className="hidden sm:flex items-center gap-1">
          {visiblePages.map((entry, idx) =>
            entry === 'ellipsis' ? (
              <span
                key={`ellipsis-${idx}`}
                className="px-2 text-sm text-[#78716C]"
                aria-hidden="true"
              >
                …
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                onClick={() => onPageChange(entry)}
                aria-current={entry === currentPage ? 'page' : undefined}
                className={`min-h-[40px] min-w-[40px] rounded-md px-2.5 py-2 font-mono text-xs font-medium tabular-nums transition-colors ${
                  entry === currentPage
                    ? 'bg-[#18181B] text-[#F7F6F2]'
                    : 'border border-[#E4E2DC] bg-white text-[#57534E] hover:bg-[#EFEDE8] hover:text-[#18181B]'
                }`}
              >
                {entry}
              </button>
            ),
          )}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage >= totalPages}
          aria-label="Next page"
          className="inline-flex min-h-[40px] items-center gap-1 rounded-md border border-[#D6D3CD] bg-white px-3 py-2 text-xs font-medium text-[#18181B] whitespace-nowrap shrink-0 transition-colors hover:bg-[#EFEDE8] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
