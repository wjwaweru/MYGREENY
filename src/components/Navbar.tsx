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
      bar: 'bg-[#F7F5EF]/95 border-[#1A241E]/10',
      text: 'text-[#1A241E]',
      navMuted: 'text-[#4E5D52]',
      underline: 'bg-[#3A5A40]',
      cta: 'bg-[#3A5A40] hover:bg-[#2C4631]',
      mobileBg: 'bg-[#F7F5EF] border-[#1A241E]/10',
      mobileActive: 'bg-[#3A5A40]/12 text-[#3A5A40]',
      mobileHover: 'hover:bg-[#EDE9DF]',
    },
    catalog: {
      bar: 'bg-[#E2E8E5]/95 border-[#172321]/12',
      text: 'text-[#172321]',
      navMuted: 'text-[#425451]',
      underline: 'bg-[#264E4A]',
      cta: 'bg-[#264E4A] hover:bg-[#1C3B38]',
      mobileBg: 'bg-[#E2E8E5] border-[#172321]/12',
      mobileActive: 'bg-[#264E4A]/12 text-[#264E4A]',
      mobileHover: 'hover:bg-[#D4DDD9]',
    },
    account: {
      bar: 'bg-[#ECE5DD]/95 border-[#211C18]/12',
      text: 'text-[#211C18]',
      navMuted: 'text-[#5B5047]',
      underline: 'bg-[#7A4633]',
      cta: 'bg-[#7A4633] hover:bg-[#5E3425]',
      mobileBg: 'bg-[#ECE5DD] border-[#211C18]/12',
      mobileActive: 'bg-[#7A4633]/12 text-[#7A4633]',
      mobileHover: 'hover:bg-[#E1D7CC]',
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
          className={`font-display text-xl font-semibold tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3A5A40] rounded-sm ${theme.text}`}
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
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3A5A40] rounded-sm ${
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
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A5A40] ${theme.cta}`}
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
