import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Product } from '../types';
import ProductCard from './ProductCard';

interface CatalogViewProps {
  products: Product[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onAddToCart: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
}

const CATEGORIES = [
  'All',
  'Leafy Greens',
  'Fruits',
  'Root & Bulb',
  'Kitchen Staples',
  'Herbs & Spices',
];

export default function CatalogView({
  products,
  loading,
  error,
  onRefresh,
  onAddToCart,
  onSelectProduct,
}: CatalogViewProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = products.filter((item) => {
      const matchesCat =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price_kes - b.price_kes);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price_kes - a.price_kes);
    }
    return list;
  }, [products, selectedCategory, searchQuery, sortBy]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#16241C]/12">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#254D3D]">
            Today’s Harvest Selection
          </p>
          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#16241C]">
            Fresh Produce Market
          </h1>
          <p className="mt-2 text-sm text-[#45564B] max-w-2xl">
            Browse farm-fresh Kenyan greens, fruits, and kitchen staples. Hover over any photo
            to view cooperative provenance and harvest window details.
          </p>
        </div>

        <p className="font-mono tabular-nums text-xs text-[#45564B]">
          Showing {filteredProducts.length} of {products.length} items
        </p>
      </div>

      {/* Category Tabs + Search + Sort Toolbar */}
      <div className="mt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Produce categories"
          className="flex flex-wrap items-center gap-1.5 p-1 bg-[#DAE2DC] rounded-lg w-fit"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#F7F9F7] text-[#16241C] shadow-xs font-semibold'
                    : 'text-[#45564B] hover:text-[#16241C]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#536358] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by produce name or category..."
              aria-label="Search produce by name or category"
              className="w-full sm:w-72 pl-9 pr-8 py-2 text-sm bg-[#F7F9F7] border border-[#16241C]/15 rounded-lg text-[#16241C] placeholder:text-[#45564B]/70 focus:outline-none focus:border-[#254D3D]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#45564B] hover:text-[#16241C] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="inline-flex items-center gap-2 bg-[#F7F9F7] border border-[#16241C]/15 rounded-lg px-3 py-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#45564B]" aria-hidden="true" />
            <label htmlFor="catalog-sort" className="sr-only">
              Sort products by price
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')
              }
              className="text-xs font-medium text-[#16241C] bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Catalog Grid States */}
      {error ? (
        <div className="mt-10 p-8 bg-[#F7F9F7] border border-[#B91C1C]/20 rounded-xl text-center">
          <p className="text-sm font-medium text-[#B91C1C]">{error}</p>
          <button
            type="button"
            onClick={onRefresh}
            className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#254D3D] rounded-lg cursor-pointer"
          >
            Retry Database Fetch
          </button>
        </div>
      ) : loading ? (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="h-96 rounded-xl bg-[#DAE2DC] animate-pulse border border-[#16241C]/8"
            />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="mt-10 p-10 bg-[#F7F9F7] border border-[#16241C]/10 rounded-xl text-center">
          <p className="text-base font-semibold text-[#16241C]">
            No produce matched your current filter
          </p>
          <p className="mt-1 text-sm text-[#45564B]">
            Clear your search query or switch back to All categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#254D3D] rounded-lg cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              theme="catalog"
              onAddToCart={onAddToCart}
              onSelectProduct={onSelectProduct}
            />
          ))}
        </div>
      )}
    </section>
  );
}
