import { useState } from 'react';
import type { CatalogCurrency } from '@config/appConfig';
import type { ProductRecord } from '@data/types';
import { formatCurrency } from '@utils/formatters';

interface ProductCardProps {
  product: ProductRecord;
  currency: CatalogCurrency;
  onSelect: (product: ProductRecord) => void;
  onAddToCart: (product: ProductRecord) => void;
}

export function ProductCard({
  product,
  currency,
  onSelect,
  onAddToCart,
}: ProductCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-[#E4E2DC] bg-white transition-transform duration-200 hover:-translate-y-0.5">
      <button
        type="button"
        onClick={() => onSelect(product)}
        aria-label={`View details for ${product.name}`}
        className="aspect-[4/3] w-full overflow-hidden bg-[#EAE6DF] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18181B]"
      >
        {!imgFailed ? (
          <img
            src={product.imageUrl}
            alt={product.imageAlt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#EAE6DF] to-[#DCD6CA] p-6 text-center">
            <span className="font-mono text-xs text-[#78716C]">{product.sku}</span>
            <span className="mt-1 font-display text-base font-semibold text-[#18181B]">
              {product.category}
            </span>
          </div>
        )}
      </button>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#78716C]">
            <span className="truncate">{product.category}</span>
            <span className="font-mono shrink-0 tabular-nums">{product.sku}</span>
          </div>

          <h3 className="mt-1.5 text-base font-semibold leading-snug text-[#18181B]">
            <button
              type="button"
              onClick={() => onSelect(product)}
              className="text-left hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18181B]"
            >
              {product.name}
            </button>
          </h3>

          <p className="mt-1 truncate text-xs text-[#57534E]">
            {product.material} · {product.availability}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#F2F0EA] pt-4">
          <div>
            <span className="font-mono text-[15px] font-medium text-[#18181B] tabular-nums">
              {formatCurrency(product.price, currency)}
            </span>
            <span className="ml-2 text-xs text-[#78716C] tabular-nums">
              ★ {product.rating.toFixed(1)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onAddToCart(product)}
            className="min-h-[38px] rounded-md border border-[#18181B] bg-white px-3.5 py-1.5 text-xs font-medium text-[#18181B] whitespace-nowrap shrink-0 transition-colors hover:bg-[#18181B] hover:text-[#F7F6F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18181B]"
          >
            Add to Bag
          </button>
        </div>
      </div>
    </article>
  );
}
