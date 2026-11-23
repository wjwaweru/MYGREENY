import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { PageView, UserProfile } from '../types';

interface NavbarProps {
  activePage: PageView;
  onNavigate: (page: PageView) => void;
  cartCount: number;
  onOpenCart: () => void;
  user: UserProfile | null;
}

export default function Navbar({
  activePage,
  onNavigate,
  cartCount,
  onOpenCart,
  user,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: Array<{ id: PageView; label: string }> = [
    { id: 'home', label: 'Home' },
    { id: 'catalog', label: 'Catalog' },
    { id: 'account', label: user ? 'Account' : 'Sign In' },
  ];

  const handleNav = (page: PageView) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  const headerThemes: Record<
    PageView,
    {
      bar: string;
      text: string;
      navMuted: string;
      underline: string;
      cta: string;
      mobileBg: string;
      mobileActive: string;
      mobileHover: string;
    }
  > = {
    home: {
      bar: 'bg-[#FAF9F6]/95 border-[#16241C]/10',
      text: 'text-[#16241C]',
      navMuted: 'text-[#536358]',
      underline: 'bg-[#1B5E3A]',
      cta: 'bg-[#1B5E3A] hover:bg-[#14472C]',
      mobileBg: 'bg-[#FAF9F6] border-[#16241C]/10',
      mobileActive: 'bg-[#1B5E3A]/10 text-[#1B5E3A]',
      mobileHover: 'hover:bg-[#F2F0EB]',
    },
    catalog: {
      bar: 'bg-[#E7ECE8]/95 border-[#16241C]/12',
      text: 'text-[#16241C]',
      navMuted: 'text-[#45564B]',
      underline: 'bg-[#254D3D]',
      cta: 'bg-[#254D3D] hover:bg-[#1B3B2E]',
      mobileBg: 'bg-[#E7ECE8] border-[#16241C]/12',
      mobileActive: 'bg-[#254D3D]/12 text-[#254D3D]',
      mobileHover: 'hover:bg-[#DAE2DC]',
    },
    account: {
      bar: 'bg-[#EBE8E1]/95 border-[#1E1D1A]/12',
      text: 'text-[#1E1D1A]',
      navMuted: 'text-[#57524A]',
      underline: 'bg-[#56483C]',
      cta: 'bg-[#56483C] hover:bg-[#3F342B]',
      mobileBg: 'bg-[#EBE8E1] border-[#1E1D1A]/12',
      mobileActive: 'bg-[#56483C]/12 text-[#56483C]',
      mobileHover: 'hover:bg-[#DFDBD2]',
    },
  };

  const theme = headerThemes[activePage];

  return (
    <header className={`sticky top-0 z-40 backdrop-blur-sm border-b no-print transition-colors duration-200 ${theme.bar}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className={`font-display text-xl font-semibold tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B5E3A] rounded-sm ${theme.text}`}
        >
          Mama Mboga Digital
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className={`hidden md:flex items-center gap-7 text-sm font-medium ${theme.navMuted}`}
        >
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B5E3A] rounded-sm ${
                  isActive ? `${theme.text} font-semibold` : `hover:${theme.text}`
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-0.5 ${theme.underline}`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3A] ${theme.cta}`}
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Basket</span>
            <span className="font-mono tabular-nums text-xs bg-white/15 px-1.5 py-0.5 rounded">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className={`md:hidden p-2 rounded-lg transition-colors cursor-pointer ${theme.text} ${theme.mobileHover}`}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className={`md:hidden border-t px-4 py-3 space-y-1 ${theme.mobileBg}`}
        >
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-3 py-2.5 text-sm rounded-lg transition-colors cursor-pointer ${
                  isActive
                    ? `${theme.mobileActive} font-semibold`
                    : `${theme.text} ${theme.mobileHover}`
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
