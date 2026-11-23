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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111D16]/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-[#FAF9F6] border border-[#16241C]/12 rounded-2xl overflow-hidden shadow-xl grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-3 right-3 z-10 p-2 rounded-lg bg-white/90 text-[#16241C] hover:bg-white border border-[#16241C]/10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: Product Visual */}
        <div className="bg-[#F2F0EB] aspect-[4/3] md:aspect-auto md:h-full overflow-hidden">
          {!imgFailed ? (
            <img
              src={product.image_url}
              alt={product.name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full min-h-64 flex flex-col items-center justify-center p-6 text-[#536358]">
              <Sprout className="w-10 h-10 mb-2 text-[#1B5E3A]" />
              <span className="text-sm font-medium">{product.name}</span>
            </div>
          )}
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="p-6 sm:p-7 flex flex-col justify-between gap-6 bg-white">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#536358]">
              <span className="uppercase tracking-wider font-medium">{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.sku}</span>
            </div>

            <h2
              id="pdp-title"
              className="mt-2 font-display text-2xl font-semibold text-[#16241C] leading-tight"
            >
              {product.name}
            </h2>

            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-mono tabular-nums text-xl font-semibold text-[#16241C]">
                KES {product.price_kes.toLocaleString()}
              </span>
              <span className="text-sm text-[#536358]">/ {product.unit_label}</span>
            </div>

            <p className="mt-4 text-sm text-[#536358] leading-relaxed">
              {product.short_description}
            </p>

            <dl className="mt-5 pt-4 border-t border-[#16241C]/10 space-y-2 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-[#536358]">Farm Origin</dt>
                <dd className="font-medium text-[#16241C] text-right">{product.farm_origin}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#536358]">Harvest Window</dt>
                <dd className="font-medium text-[#16241C] text-right">{product.harvest_window}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#536358]">Quality Note</dt>
                <dd className="font-medium text-[#16241C] text-right max-w-[220px]">
                  {product.rollover_note}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#536358]">Live SQL Stock</dt>
                <dd className="font-mono tabular-nums font-medium text-[#1B5E3A]">
                  {product.stock_qty} units available
                </dd>
              </div>
            </dl>
          </div>

          <div className="pt-4 border-t border-[#16241C]/10 flex items-center gap-3">
            <div className="inline-flex items-center border border-[#16241C]/15 rounded-lg bg-[#FAF9F6]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="p-2.5 text-[#16241C] hover:bg-[#F2F0EB] rounded-l-lg cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-3.5 font-mono tabular-nums text-sm font-semibold text-[#16241C]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                aria-label="Increase quantity"
                className="p-2.5 text-[#16241C] hover:bg-[#F2F0EB] rounded-r-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              disabled={isOutOfStock}
              className="flex-1 py-2.5 px-5 text-sm font-semibold text-white bg-[#1B5E3A] hover:bg-[#14472C] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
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
