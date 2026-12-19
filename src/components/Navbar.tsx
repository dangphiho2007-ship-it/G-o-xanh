import { useState } from 'react';
import { Menu, QrCode, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';

interface NavbarProps {
  onOpenQr: () => void;
}

export function Navbar({ onOpenQr }: NavbarProps) {
  const { totalItems, openCart } = useCart();
  const { lang, setLang, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: t.nav.shop, href: '#shop' },
    { label: t.nav.customizer, href: '#customizer' },
    { label: t.nav.craft, href: '#craft' },
    { label: t.nav.care, href: '#care' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#F9F5F0]/92 backdrop-blur-md border-b border-[#E6D7C3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-16 sm:h-[72px] flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="font-serif-display text-2xl sm:text-[28px] font-semibold tracking-tight text-[#4A3222] whitespace-nowrap shrink-0"
        >
          Gáo Xanh
        </a>

        {/* Zone 2: Concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#6E5544] hover:text-[#4A3222] border-b border-transparent hover:border-[#5C735B] py-1 transition-colors whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Language Switcher + Bag Action + Mobile Menu */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center rounded-lg bg-[#E6D7C3]/70 p-0.5 border border-[#D9C9B4]"
          >
            <button
              type="button"
              onClick={() => setLang('vi')}
              aria-pressed={lang === 'vi'}
              className={`px-2 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                lang === 'vi'
                  ? 'bg-[#F9F5F0] text-[#4A3222] shadow-sm'
                  : 'text-[#6E5544] hover:text-[#4A3222]'
              }`}
            >
              VI
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`px-2 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                lang === 'en'
                  ? 'bg-[#F9F5F0] text-[#4A3222] shadow-sm'
                  : 'text-[#6E5544] hover:text-[#4A3222]'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenQr}
            aria-label={t.qr.openAria}
            title={t.qr.label}
            className="p-2 rounded-lg border border-[#D9C9B4] bg-[#F9F5F0] hover:bg-[#E6D7C3]/70 text-[#4A3222] transition-colors cursor-pointer shrink-0"
          >
            <QrCode className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={openCart}
            aria-label={t.nav.openBagAria(totalItems)}
            className="inline-flex items-center gap-2 rounded-full bg-[#4A3222] hover:bg-[#362317] text-[#F9F5F0] px-3.5 sm:px-4 py-2 text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">{t.nav.bag}</span>
            <span className="tabular-nums text-[#E6D7C3]">({totalItems})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            className="md:hidden p-2 rounded-lg text-[#4A3222] hover:bg-[#E6D7C3]/60 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="md:hidden border-t border-[#E6D7C3] bg-[#F9F5F0] px-4 py-3 flex flex-col gap-1"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="py-2.5 px-2 text-sm font-medium text-[#4A3222] hover:bg-[#E6D7C3]/50 rounded-lg transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
