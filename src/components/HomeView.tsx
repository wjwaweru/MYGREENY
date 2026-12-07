import { ArrowRight, Sprout } from 'lucide-react';
import { useState } from 'react';
import { PageView, Product } from '../types';
import ProductCard from './ProductCard';

interface HomeViewProps {
  products: Product[];
  loading: boolean;
  onNavigate: (page: PageView) => void;
  onAddToCart: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/hero_mama_mboga_market_1795274043699.jpg';

export default function HomeView({
  products,
  loading,
  onNavigate,
  onAddToCart,
  onSelectProduct,
}: HomeViewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <div className="space-y-20 pb-16">
      {/* Section 1: Storefront Hero Split + 4-Column Neighborhood KPI Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#8F5136]">
                Kilimani &amp; Kileleshwa · Same-Day Harvest
              </p>
              <h1
                className="mt-3 font-display font-semibold text-[#1A241E] tracking-tight leading-[1.08]"
                style={{
                  fontSize: 'clamp(2.25rem, 3.8vw, 3.4rem)',
                  textWrap: 'balance',
                }}
              >
                Your neighborhood mama mboga, weighed and delivered digitally.
              </h1>
              <p className="mt-5 text-base text-[#4E5D52] leading-relaxed max-w-prose">
                Mama Mboga Digital connects Limuru, Mwea, and Murang’a smallholder harvests
                directly to your kitchen counter in 90 minutes—backed by transparent
                digital scales, pay-on-delivery convenience, and live stock availability.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#3A5A40] hover:bg-[#2C4631] rounded-lg transition-colors cursor-pointer"
              >
                <span>Shop Fresh Catalog</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('account')}
                className="px-5 py-3 text-sm font-semibold text-[#1A241E] bg-[#EDE9DF] hover:bg-[#E1DBD0] rounded-lg transition-colors cursor-pointer"
              >
                Create Account
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[280px] sm:min-h-[360px] rounded-2xl overflow-hidden bg-[#EDE9DF] border border-[#1A241E]/10">
              {!heroImgFailed ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Fresh neighborhood produce stand in morning sunlight"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center text-[#4E5D52]">
                  <Sprout className="w-10 h-10 mb-3 text-[#3A5A40]" />
                  <p className="font-display text-xl text-[#1A241E]">
                    Mama Mboga Digital Fresh Produce Stand
                  </p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#162019]/85 via-[#162019]/40 to-transparent text-white">
                <p className="text-xs font-medium text-white/90">
                  Morning Dispatch · Limuru Greens &amp; Mwea Tomatoes
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Operations KPI Strip */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 border-y border-[#1A241E]/10 py-6">
          <div>
            <p className="font-mono tabular-nums text-xl font-semibold text-[#1A241E]">
              90 min
            </p>
            <p className="mt-1 text-xs text-[#4E5D52]">
              Average Kilimani &amp; Kileleshwa rider dispatch
            </p>
          </div>
          <div>
            <p className="font-mono tabular-nums text-xl font-semibold text-[#1A241E]">
              05:30 EAT
            </p>
            <p className="mt-1 text-xs text-[#4E5D52]">
              Daily farm-gate arrival from partner cooperatives
            </p>
          </div>
          <div>
            <p className="font-mono tabular-nums text-xl font-semibold text-[#1A241E]">
              100%
            </p>
            <p className="mt-1 text-xs text-[#4E5D52]">
              Digital scale net-weight verification per bundle
            </p>
          </div>
          <div>
            <p className="font-mono tabular-nums text-xl font-semibold text-[#1A241E]">
              Pay on Delivery
            </p>
            <p className="mt-1 text-xs text-[#4E5D52]">
              M-Pesa or Cash at your door · Free above KES 1,000
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Harvest Collection (3-Column Grid with Rollovers) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#8F5136]">
              Today’s Fresh Harvest
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#1A241E]">
              Signature Kitchen Produce
            </h2>
            <p className="mt-1.5 text-sm text-[#4E5D52]">
              Hover or tap the eye icon on any produce photo to inspect farm origin and harvest freshness.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3A5A40] hover:text-[#2C4631] whitespace-nowrap cursor-pointer"
          >
            <span>Filter Full Catalog</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-96 rounded-xl bg-[#EDE9DF] animate-pulse border border-[#1A241E]/8"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                onSelectProduct={onSelectProduct}
              />
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Neighborhood Value Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#EDE9DF] border border-[#1A241E]/10 rounded-2xl p-6 sm:p-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-wider text-[#8F5136]">
              Farm-to-Kitchen Standard
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#1A241E]">
              Why households choose Mama Mboga Digital over roadside guesswork
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <p className="font-mono text-xs font-medium text-[#3A5A40]">01. Fair Weight &amp; Traceability</p>
              <h3 className="mt-2 text-base font-semibold text-[#1A241E]">
                Verified farm-gate batches
              </h3>
              <p className="mt-2 text-sm text-[#4E5D52] leading-relaxed">
                Every tomato punnet and greens bundle is weighed digitally and tagged with its
                morning harvest window and cooperative origin.
              </p>
            </div>

            <div>
              <p className="font-mono text-xs font-medium text-[#3A5A40]">02. Live Stock &amp; Rewards</p>
              <h3 className="mt-2 text-base font-semibold text-[#1A241E]">
                Zero wasted morning trips
              </h3>
              <p className="mt-2 text-sm text-[#4E5D52] leading-relaxed">
                Real-time stock availability prevents out-of-stock surprises, while registered
                shoppers earn Mboga Loyalty Points on every basket.
              </p>
            </div>

            <div>
              <p className="font-mono text-xs font-medium text-[#3A5A40]">03. Flexible Checkout</p>
              <h3 className="mt-2 text-base font-semibold text-[#1A241E]">
                Pay on delivery &amp; order tracking
              </h3>
              <p className="mt-2 text-sm text-[#4E5D52] leading-relaxed">
                Settle via M-Pesa or Cash when your rider arrives, and follow every basket
                from packing to doorstep delivery in your account.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
