import { useEffect, useState } from 'react';
import { Check, Minus, Plus, Trash2, X } from 'lucide-react';
import type { CatalogCurrency } from '@config/appConfig';
import type { CartItem } from '@data/types';
import { formatCurrency } from '@utils/formatters';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  currency: CatalogCurrency;
  onClose: () => void;
  onUpdateQuantity: (productId: number, delta: number) => void;
  onRemoveItem: (productId: number) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  currency,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setConfirmedOrderId(null);
      return undefined;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const subtotal = items.reduce(
    (sum, entry) => sum + entry.product.price * entry.quantity,
    0,
  );
  const totalCount = items.reduce((sum, entry) => sum + entry.quantity, 0);
  const freeShippingThreshold = 500;
  const shippingCost = subtotal === 0 || subtotal >= freeShippingThreshold ? 0 : 25;

  const handleCheckout = () => {
    if (items.length === 0) {
      return;
    }
    const orderNumber = `MRW-${String(1040 + (totalCount % 900)).padStart(4, '0')}`;
    setConfirmedOrderId(orderNumber);
    onClearCart();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      className="fixed inset-0 z-50 flex justify-end bg-[#18181B]/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[#E4E2DC] bg-[#F7F6F2] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E4E2DC] bg-white px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#18181B]">
              Studio Bag
            </h2>
            <p className="text-xs text-[#78716C] tabular-nums">
              {totalCount} {totalCount === 1 ? 'object' : 'objects'} selected
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E4E2DC] bg-white text-[#18181B] hover:bg-[#EFEDE8]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {confirmedOrderId ? (
            <div className="rounded-lg border border-[#E4E2DC] bg-white p-6">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#18181B] text-[#F7F6F2]">
                <Check className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold text-[#18181B]">
                Order #{confirmedOrderId} Confirmed
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                Your studio allocation has been registered for preparation and dispatch.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 min-h-[42px] w-full rounded-md bg-[#18181B] px-4 py-2 text-sm font-medium text-[#F7F6F2] hover:bg-[#27272A]"
              >
                Return to Catalog
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-lg border border-[#E4E2DC] bg-white p-8 text-center">
              <p className="text-sm font-medium text-[#18181B]">Your studio bag is empty</p>
              <p className="mt-1.5 text-xs text-[#78716C]">
                Add lighting, audio hardware, ceramics, or instruments from the catalog to review quantities.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map(({ product, quantity }) => (
                <li
                  key={product.id}
                  className="flex gap-4 rounded-lg border border-[#E4E2DC] bg-white p-4"
                >
                  <img
                    src={product.imageUrl}
                    alt={product.imageAlt}
                    referrerPolicy="no-referrer"
                    className="h-20 w-24 shrink-0 rounded object-cover bg-[#EAE6DF]"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-[11px] text-[#78716C]">{product.sku}</p>
                        <p className="text-sm font-semibold text-[#18181B] leading-snug">
                          {product.name}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="rounded p-1 text-[#78716C] hover:text-[#18181B]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded border border-[#D6D3CD] bg-[#FAF9F6]">
                        <button
                          type="button"
                          aria-label={`Decrease quantity for ${product.name}`}
                          onClick={() => onUpdateQuantity(product.id, -1)}
                          className="inline-flex h-8 w-8 items-center justify-center text-[#18181B] hover:bg-[#EFEDE8]"
                        >
                          <Minus className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <span className="min-w-[28px] text-center font-mono text-xs tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity for ${product.name}`}
                          onClick={() => onUpdateQuantity(product.id, 1)}
                          className="inline-flex h-8 w-8 items-center justify-center text-[#18181B] hover:bg-[#EFEDE8]"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>

                      <span className="font-mono text-sm font-medium text-[#18181B] tabular-nums">
                        {formatCurrency(product.price * quantity, currency)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && !confirmedOrderId && (
          <div className="border-t border-[#E4E2DC] bg-white p-6">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#57534E]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(subtotal, currency)}
                </span>
              </div>
              <div className="flex justify-between text-[#57534E]">
                <span>Insured Studio Courier</span>
                <span className="font-mono tabular-nums">
                  {shippingCost === 0 ? 'Complimentary' : formatCurrency(shippingCost, currency)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#EFEDE8] pt-2 text-base font-semibold text-[#18181B]">
                <span>Total</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(subtotal + shippingCost, currency)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="mt-5 min-h-[44px] w-full rounded-md bg-[#18181B] px-5 py-2.5 text-sm font-medium text-[#F7F6F2] transition-colors hover:bg-[#27272A]"
            >
              Confirm Studio Order
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
