import { ShoppingBag } from 'lucide-react';

interface HeaderProps {
  appName: string;
  cartCount: number;
  onOpenCart: () => void;
}

export function Header({ appName, cartCount, onOpenCart }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E4E2DC] bg-[#F7F6F2]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
        <a
          href="#top"
          className="font-display text-xl font-semibold tracking-tight text-[#18181B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#18181B]"
        >
          {appName}
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]"
        >
          <a
            href="#catalog"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#18181B] hover:underline hover:underline-offset-4"
          >
            Catalog
          </a>
          <a
            href="#collections"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#18181B] hover:underline hover:underline-offset-4"
          >
            Collections
          </a>
          <a
            href="#specifications"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#18181B] hover:underline hover:underline-offset-4"
          >
            Specifications
          </a>
          <a
            href="#architecture"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#18181B] hover:underline hover:underline-offset-4"
          >
            Architecture
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping bag, ${cartCount} items`}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#18181B] px-4 py-2 text-sm font-medium text-[#F7F6F2] whitespace-nowrap shrink-0 transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18181B]"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="tabular-nums">Bag ({cartCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
