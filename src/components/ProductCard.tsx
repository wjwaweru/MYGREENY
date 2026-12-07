import { Check, Eye, Plus, Sprout } from 'lucide-react';
import { useState } from 'react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  theme?: 'home' | 'catalog';
}

export default function ProductCard({
  product,
  onAddToCart,
  onSelectProduct,
  theme = 'home',
}: ProductCardProps) {
  // Interactive JavaScript rollover state (mouse hover, keyboard focus, or touch toggle)
  const [isRolledOver, setIsRolledOver] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const isLowStock = product.stock_qty <= product.reorder_level && product.stock_qty > 0;
  const isOutOfStock = product.stock_qty <= 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    onAddToCart(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const handleToggleRollover = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsRolledOver((prev) => !prev);
  };

  return (
    <article
      onMouseEnter={() => setIsRolledOver(true)}
      onMouseLeave={() => setIsRolledOver(false)}
      className={`group flex flex-col border rounded-xl overflow-hidden transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-md ${
        theme === 'catalog'
          ? 'bg-[#F6F8F7] border-[#172321]/12'
          : 'bg-[#FDFCF9] border-[#1A241E]/10'
      }`}
    >
      {/* 4:3 Image Frame with JavaScript Interactive Rollover Overlay */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelectProduct(product)}
        onFocus={() => setIsRolledOver(true)}
        onBlur={() => setIsRolledOver(false)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectProduct(product);
          }
        }}
        aria-label={`Inspect ${product.name}`}
        className="relative aspect-[4/3] w-full bg-[#EDE9DF] overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#3A5A40]"
      >
        {!imgFailed ? (
          <img
            src={product.image_url}
            alt={`${product.name} from ${product.farm_origin}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`w-full h-full object-cover transition-transform duration-300 ease-out ${
              isRolledOver ? 'scale-[1.06]' : 'scale-100'
            }`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#EDE9DF] to-[#E1DBD0] text-[#4E5D52]">
            <Sprout className="w-8 h-8 mb-2 text-[#3A5A40]" aria-hidden="true" />
            <span className="text-sm font-semibold text-[#1A241E]">{product.name}</span>
          </div>
        )}

        {/* Rollover Provenance Scrim (JavaScript hover/focus/tap reveal) */}
        <div
          aria-hidden={!isRolledOver}
          className={`absolute inset-0 bg-gradient-to-t from-[#111D16]/90 via-[#111D16]/55 to-transparent p-4 flex flex-col justify-end transition-opacity duration-200 ${
            isRolledOver ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <p className="text-[11px] font-mono tracking-wide text-white/80">
            {product.sku} · {product.farm_origin}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-white">
            {product.rollover_note}
          </p>
          <p className="mt-1.5 text-[11px] font-medium text-[#A7E3BF]">
            {product.harvest_window}
          </p>
        </div>

        {/* Touch-friendly rollover toggle button */}
        <button
          type="button"
          onClick={handleToggleRollover}
          aria-label={`Toggle harvest inspection details for ${product.name}`}
          className="absolute top-3 right-3 p-2 rounded-lg bg-white/90 text-[#16241C] hover:bg-white shadow-sm transition-colors cursor-pointer md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100"
        >
          <Eye className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Product Body (strictly uniform field order across all cards) */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#536358]">
            <span className="uppercase tracking-wider font-medium">{product.category}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{product.unit_label}</span>
          </div>

          <h3 className="mt-1.5 text-base font-semibold text-[#1A241E] leading-snug">
            <button
              type="button"
              onClick={() => onSelectProduct(product)}
              className={`text-left transition-colors cursor-pointer ${
                theme === 'catalog' ? 'hover:text-[#264E4A]' : 'hover:text-[#3A5A40]'
              }`}
            >
              {product.name}
            </button>
          </h3>

          <p className="mt-1.5 text-sm text-[#4E5D52] line-clamp-2 leading-relaxed">
            {product.short_description}
          </p>
        </div>

        <div className="pt-3 border-t border-[#1A241E]/8 flex items-center justify-between gap-3">
          <div>
            <p className="font-mono tabular-nums text-[15px] font-semibold text-[#1A241E]">
              KES {product.price_kes.toLocaleString()}
            </p>
            <p
              className={`text-xs font-medium mt-0.5 tabular-nums ${
                isOutOfStock
                  ? 'text-[#B91C1C]'
                  : isLowStock
                  ? 'text-[#A65B2A]'
                  : 'text-[#4E5D52]'
              }`}
            >
              {isOutOfStock
                ? 'Sold out today'
                : isLowStock
                ? `Low stock · ${product.stock_qty} left`
                : `In stock · ${product.stock_qty} left`}
            </p>
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={isOutOfStock}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              justAdded
                ? 'bg-[#1A241E] text-white'
                : theme === 'catalog'
                ? 'bg-[#264E4A] hover:bg-[#1C3B38] text-white'
                : 'bg-[#3A5A40] hover:bg-[#2C4631] text-white'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Added</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add to Basket</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
