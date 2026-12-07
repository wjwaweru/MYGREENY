/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useCallback, useEffect, useState } from 'react';
import AuthAccountView from './components/AuthAccountView';
import CartDrawer from './components/CartDrawer';
import CatalogView from './components/CatalogView';
import HomeView from './components/HomeView';
import Navbar from './components/Navbar';
import ProductDetailModal from './components/ProductDetailModal';
import { CartItem, OrderRecord, PageView, Product, UserProfile } from './types';

export default function App() {
  const [activePage, setActivePage] = useState<PageView>('home');
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Auth session token kept strictly in React memory (never localStorage)
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  const fetchProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsError(null);
    try {
      const response = await fetch('/api/products');
      const data = await response.json();
      if (!response.ok) {
        setProductsError(data.error || 'Could not load produce catalog.');
        return;
      }
      setProducts(data.products || []);
    } catch {
      setProductsError('Unable to reach produce catalog API.');
    } finally {
      setProductsLoading(false);
    }
  }, []);

  const fetchAccountProfile = useCallback(async (token: string) => {
    try {
      const response = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) return;
      const data = await response.json();
      if (data.user) setUser(data.user);
      if (Array.isArray(data.orders)) setOrders(data.orders);
    } catch {
      // Ignore silent refresh failures
    }
  }, []);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  const handleNavigate = (page: PageView) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        const nextQty = Math.min(product.stock_qty, existing.quantity + quantity);
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: nextQty } : item
        );
      }
      return [...prev, { product, quantity: Math.min(product.stock_qty, quantity) }];
    });
  };

  const handleUpdateQty = (productId: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id !== productId) return item;
          const next = item.quantity + delta;
          if (next <= 0) return null;
          return { ...item, quantity: Math.min(item.product.stock_qty, next) };
        })
        .filter((item): item is CartItem => item !== null)
    );
  };

  const handleRemoveItem = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleAuthSuccess = (token: string, nextUser: UserProfile) => {
    setSessionToken(token);
    setUser(nextUser);
    void fetchAccountProfile(token);
  };

  const handleLogout = () => {
    setSessionToken(null);
    setUser(null);
    setOrders([]);
  };

  const handleOrderSuccess = () => {
    setCart([]);
    void fetchProducts();
    if (sessionToken) {
      void fetchAccountProfile(sessionToken);
    }
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const pageShellClass: Record<PageView, string> = {
    home: 'bg-[#F7F5EF] text-[#1A241E]',
    catalog: 'bg-[#E2E8E5] text-[#172321]',
    account: 'bg-[#ECE5DD] text-[#211C18]',
  };

  const footerClass: Record<PageView, string> = {
    home: 'bg-[#FDFCF9] border-[#1A241E]/10 text-[#4E5D52]',
    catalog: 'bg-[#D8E1DE] border-[#172321]/12 text-[#425451]',
    account: 'bg-[#E2D8CE] border-[#211C18]/12 text-[#5B5047]',
  };

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-200 ${pageShellClass[activePage]}`}>
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        user={user}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <HomeView
            products={products}
            loading={productsLoading}
            onNavigate={handleNavigate}
            onAddToCart={(p) => handleAddToCart(p, 1)}
            onSelectProduct={setSelectedProduct}
          />
        )}

        {activePage === 'catalog' && (
          <CatalogView
            products={products}
            loading={productsLoading}
            error={productsError}
            onRefresh={() => void fetchProducts()}
            onAddToCart={(p) => handleAddToCart(p, 1)}
            onSelectProduct={setSelectedProduct}
          />
        )}

        {activePage === 'account' && (
          <AuthAccountView
            user={user}
            orders={orders}
            onAuthSuccess={handleAuthSuccess}
            onLogout={handleLogout}
            onNavigate={handleNavigate}
            onRefreshOrders={
              sessionToken ? () => fetchAccountProfile(sessionToken) : undefined
            }
          />
        )}
      </main>

      <footer className={`border-t py-8 mt-12 no-print transition-colors duration-200 ${footerClass[activePage]}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <div>
            <p
              className={`font-display text-sm font-semibold ${
                activePage === 'account'
                  ? 'text-[#211C18]'
                  : activePage === 'catalog'
                  ? 'text-[#172321]'
                  : 'text-[#1A241E]'
              }`}
            >
              Mama Mboga Digital
            </p>
            <p className="mt-1">
              Farm-to-Kitchen Fresh Produce Delivery · Kilimani &amp; Kileleshwa, Nairobi
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className={`cursor-pointer ${
                activePage === 'account' ? 'hover:text-[#211C18]' : 'hover:text-[#1A241E]'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('catalog')}
              className={`cursor-pointer ${
                activePage === 'account' ? 'hover:text-[#211C18]' : 'hover:text-[#1A241E]'
              }`}
            >
              Produce Catalog
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('account')}
              className={`cursor-pointer ${
                activePage === 'account' ? 'hover:text-[#211C18]' : 'hover:text-[#1A241E]'
              }`}
            >
              Customer Account
            </button>
          </div>
        </div>
      </footer>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        user={user}
        sessionToken={sessionToken}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onOrderSuccess={handleOrderSuccess}
      />
    </div>
  );
}
