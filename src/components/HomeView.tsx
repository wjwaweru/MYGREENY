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
              <p className="text-xs font-medium uppercase tracking-wider text-[#1B5E3A]">
                Kilimani &amp; Kileleshwa · Same-Day Harvest
              </p>
              <h1
                className="mt-3 font-display font-semibold text-[#16241C] tracking-tight leading-[1.08]"
                style={{
                  fontSize: 'clamp(2.25rem, 3.8vw, 3.4rem)',
                  textWrap: 'balance',
                }}
              >
                Your neighborhood mama mboga, weighed and delivered digitally.
              </h1>
              <p className="mt-5 text-base text-[#536358] leading-relaxed max-w-prose">
                Mama Amina’s Soko connects Limuru, Mwea, and Murang’a smallholder harvests
                directly to your kitchen counter in 90 minutes—backed by transparent
                digital scales, M-Pesa STK Push, and live inventory control.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#1B5E3A] hover:bg-[#14472C] rounded-lg transition-colors cursor-pointer"
              >
                <span>Shop Fresh Catalog</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('report')}
                className="px-5 py-3 text-sm font-semibold text-[#16241C] bg-[#F2F0EB] hover:bg-[#E7E4DC] rounded-lg transition-colors cursor-pointer"
              >
                Read Strategy Report
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[280px] sm:min-h-[360px] rounded-2xl overflow-hidden bg-[#F2F0EB] border border-[#16241C]/10">
              {!heroImgFailed ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Mama Amina’s Soko fresh produce stand in morning sunlight"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center text-[#536358]">
                  <Sprout className="w-10 h-10 mb-3 text-[#1B5E3A]" />
                  <p className="font-display text-xl text-[#16241C]">
                    Mama Amina’s Fresh Produce Stall
                  </p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#111D16]/85 via-[#111D16]/40 to-transparent text-white">
                <p className="text-xs font-medium text-white/90">
                  Morning Dispatch · Limuru Greens &amp; Mwea Tomatoes
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Operations KPI Strip */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 border-y border-[#16241C]/10 py-6">
          <div>
            <p className="font-mono tabular-nums text-xl font-semibold text-[#16241C]">
              90 min
            </p>
            <p className="mt-1 text-xs text-[#536358]">
              Average Kilimani &amp; Kileleshwa rider dispatch
            </p>
          </div>
          <div>
            <p className="font-mono tabular-nums text-xl font-semibold text-[#16241C]">
              05:30 EAT
            </p>
            <p className="mt-1 text-xs text-[#536358]">
              Daily farm-gate arrival from partner cooperatives
            </p>
          </div>
          <div>
            <p className="font-mono tabular-nums text-xl font-semibold text-[#16241C]">
              100%
            </p>
            <p className="mt-1 text-xs text-[#536358]">
              Digital scale net-weight verification per bundle
            </p>
          </div>
          <div>
            <p className="font-mono tabular-nums text-xl font-semibold text-[#16241C]">
              M-Pesa STK
            </p>
            <p className="mt-1 text-xs text-[#536358]">
              Instant mobile checkout · Free delivery above KES 1,000
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Harvest Collection (3-Column Grid with Rollovers) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#1B5E3A]">
              Today’s Database-Backed Harvest
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#16241C]">
              Signature Kitchen Produce
            </h2>
            <p className="mt-1.5 text-sm text-[#536358]">
              Hover or tap the eye icon on any produce photo to inspect farm origin and harvest freshness.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B5E3A] hover:text-[#14472C] whitespace-nowrap cursor-pointer"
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
                className="h-96 rounded-xl bg-[#F2F0EB] animate-pulse border border-[#16241C]/8"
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

      {/* Section 3: Brick-and-Mortar Digital Transition Story */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#F2F0EB] border border-[#16241C]/10 rounded-2xl p-6 sm:p-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-wider text-[#1B5E3A]">
              N-Tier Digital Transformation
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#16241C]">
              Why households choose Mama Mboga Digital over roadside guesswork
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <p className="font-mono text-xs font-medium text-[#1B5E3A]">01. Fair Weight &amp; Traceability</p>
              <h3 className="mt-2 text-base font-semibold text-[#16241C]">
                Verified farm-gate batches
              </h3>
              <p className="mt-2 text-sm text-[#536358] leading-relaxed">
                Every tomato punnet and greens bundle is weighed digitally and logged in our SQL
                inventory ledger with harvest timestamp and cooperative origin.
              </p>
            </div>

            <div>
              <p className="font-mono text-xs font-medium text-[#1B5E3A]">02. Live Stock &amp; CRM</p>
              <h3 className="mt-2 text-base font-semibold text-[#16241C]">
                Zero wasted morning trips
              </h3>
              <p className="mt-2 text-sm text-[#536358] leading-relaxed">
                Real-time stock decrements prevent overselling, while registered shoppers earn
                Mboga Loyalty Points and receive restock reminders.
              </p>
            </div>

            <div>
              <p className="font-mono text-xs font-medium text-[#1B5E3A]">03. Secure Checkout</p>
              <h3 className="mt-2 text-base font-semibold text-[#16241C]">
                M-Pesa STK &amp; encrypted accounts
              </h3>
              <p className="mt-2 text-sm text-[#536358] leading-relaxed">
                Customer credentials are protected with salted scrypt hashing, TLS transport,
                and parameterized SQL statements across every POST request.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
