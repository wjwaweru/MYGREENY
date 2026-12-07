import { Minus, Plus, Sprout, X } from 'lucide-react';
import { useState } from 'react';
import { Product } from '../types';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [imgFailed, setImgFailed] = useState(false);

  if (!product) return null;

  const maxQty = Math.max(1, product.stock_qty);
  const isOutOfStock = product.stock_qty <= 0;

  const handleAdd = () => {
    if (isOutOfStock) return;
    onAddToCart(product, quantity);
    setQuantity(1);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#162019]/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-[#F7F5EF] border border-[#1A241E]/12 rounded-2xl overflow-hidden shadow-xl grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-3 right-3 z-10 p-2 rounded-lg bg-[#FDFCF9]/90 text-[#1A241E] hover:bg-[#FDFCF9] border border-[#1A241E]/10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: Product Visual */}
        <div className="bg-[#EDE9DF] aspect-[4/3] md:aspect-auto md:h-full overflow-hidden">
          {!imgFailed ? (
            <img
              src={product.image_url}
              alt={product.name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full min-h-64 flex flex-col items-center justify-center p-6 text-[#4E5D52]">
              <Sprout className="w-10 h-10 mb-2 text-[#3A5A40]" />
              <span className="text-sm font-medium">{product.name}</span>
            </div>
          )}
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="p-6 sm:p-7 flex flex-col justify-between gap-6 bg-[#FDFCF9]">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#4E5D52]">
              <span className="uppercase tracking-wider font-medium text-[#8F5136]">{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.sku}</span>
            </div>

            <h2
              id="pdp-title"
              className="mt-2 font-display text-2xl font-semibold text-[#1A241E] leading-tight"
            >
              {product.name}
            </h2>

            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-mono tabular-nums text-xl font-semibold text-[#1A241E]">
                KES {product.price_kes.toLocaleString()}
              </span>
              <span className="text-sm text-[#4E5D52]">/ {product.unit_label}</span>
            </div>

            <p className="mt-4 text-sm text-[#4E5D52] leading-relaxed">
              {product.short_description}
            </p>

            <dl className="mt-5 pt-4 border-t border-[#1A241E]/10 space-y-2 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-[#4E5D52]">Farm Origin</dt>
                <dd className="font-medium text-[#1A241E] text-right">{product.farm_origin}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#4E5D52]">Harvest Window</dt>
                <dd className="font-medium text-[#1A241E] text-right">{product.harvest_window}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#4E5D52]">Quality Note</dt>
                <dd className="font-medium text-[#1A241E] text-right max-w-[220px]">
                  {product.rollover_note}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#4E5D52]">Availability</dt>
                <dd className="font-mono tabular-nums font-medium text-[#3A5A40]">
                  {product.stock_qty} units available
                </dd>
              </div>
            </dl>
          </div>

          <div className="pt-4 border-t border-[#1A241E]/10 flex items-center gap-3">
            <div className="inline-flex items-center border border-[#1A241E]/15 rounded-lg bg-[#F7F5EF]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="p-2.5 text-[#1A241E] hover:bg-[#EDE9DF] rounded-l-lg cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-3.5 font-mono tabular-nums text-sm font-semibold text-[#1A241E]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                aria-label="Increase quantity"
                className="p-2.5 text-[#1A241E] hover:bg-[#EDE9DF] rounded-r-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              disabled={isOutOfStock}
              className="flex-1 py-2.5 px-5 text-sm font-semibold text-white bg-[#3A5A40] hover:bg-[#2C4631] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              {isOutOfStock
                ? 'Out of Stock'
                : `Add · KES ${(product.price_kes * quantity).toLocaleString()}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
