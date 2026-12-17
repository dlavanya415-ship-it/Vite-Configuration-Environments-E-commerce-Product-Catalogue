import { useEffect, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import type { CatalogCurrency } from '@config/appConfig';
import type { ProductRecord } from '@data/types';
import { formatCurrency } from '@utils/formatters';

interface ProductModalProps {
  product: ProductRecord | null;
  currency: CatalogCurrency;
  onClose: () => void;
  onAddToCart: (product: ProductRecord, quantity: number) => void;
}

export function ProductModal({
  product,
  currency,
  onClose,
  onAddToCart,
}: ProductModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setQuantity(1);
    setImgFailed(false);
  }, [product]);

  useEffect(() => {
    if (!product) {
      return undefined;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="relative grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-lg border border-[#E4E2DC] bg-white shadow-xl md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E4E2DC] bg-white/95 text-[#18181B] transition-colors hover:bg-[#EFEDE8]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="bg-[#EAE6DF] md:col-span-6">
          <div className="aspect-[4/3] h-full w-full overflow-hidden">
            {!imgFailed ? (
              <img
                src={product.imageUrl}
                alt={product.imageAlt}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                <span className="font-mono text-xs text-[#78716C]">{product.sku}</span>
                <span className="mt-2 font-display text-xl font-semibold text-[#18181B]">
                  {product.name}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between p-6 md:col-span-6 md:p-8">
          <div>
            <p className="text-xs font-medium text-[#78716C]">
              {product.category} · {product.collection} ·{' '}
              <span className="font-mono">{product.sku}</span>
            </p>
            <h2
              id="pdp-modal-title"
              className="mt-2 font-display text-2xl font-semibold leading-snug text-[#18181B]"
            >
              {product.name}
            </h2>

            <div className="mt-3 flex items-baseline gap-4">
              <span className="font-mono text-2xl font-medium text-[#18181B] tabular-nums">
                {formatCurrency(product.price, currency)}
              </span>
              <span className="text-xs text-[#57534E] tabular-nums">
                ★ {product.rating.toFixed(1)} ({product.reviewCount} reviews)
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#57534E]">
              {product.description}
            </p>

            <dl className="mt-6 grid grid-cols-2 gap-y-3 border-t border-[#EFEDE8] pt-4 text-xs">
              <div>
                <dt className="text-[#78716C]">Material</dt>
                <dd className="mt-0.5 font-medium text-[#18181B]">{product.material}</dd>
              </div>
              <div>
                <dt className="text-[#78716C]">Dimensions</dt>
                <dd className="mt-0.5 font-mono font-medium text-[#18181B] tabular-nums">
                  {product.dimensions}
                </dd>
              </div>
              <div>
                <dt className="text-[#78716C]">Availability</dt>
                <dd className="mt-0.5 font-medium text-[#18181B]">{product.availability}</dd>
              </div>
              <div>
                <dt className="text-[#78716C]">Dispatch</dt>
                <dd className="mt-0.5 font-medium text-[#18181B]">
                  {product.inStock ? 'Ships within 24 hours' : 'Made to order (10–14 days)'}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-8 flex items-center gap-3 border-t border-[#EFEDE8] pt-5">
            <div className="inline-flex items-center rounded-md border border-[#D6D3CD] bg-[#FAF9F6]">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="inline-flex min-h-[42px] min-w-[40px] items-center justify-center text-[#18181B] hover:bg-[#EFEDE8]"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="min-w-[36px] text-center font-mono text-sm font-medium tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                className="inline-flex min-h-[42px] min-w-[40px] items-center justify-center text-[#18181B] hover:bg-[#EFEDE8]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onAddToCart(product, quantity);
                onClose();
              }}
              className="min-h-[44px] flex-1 rounded-md bg-[#18181B] px-5 py-2.5 text-sm font-medium text-[#F7F6F2] whitespace-nowrap transition-colors hover:bg-[#27272A]"
            >
              Add to Bag · {formatCurrency(product.price * quantity, currency)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
