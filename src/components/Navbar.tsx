import { useState } from 'react';
import { Menu, Moon, QrCode, ShoppingBag, Sun, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

interface NavbarProps {
  onOpenQr: () => void;
}

export function Navbar({ onOpenQr }: NavbarProps) {
  const { totalItems, openCart } = useCart();
  const { lang, setLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: t.nav.shop, href: '#shop' },
    { label: t.nav.customizer, href: '#customizer' },
    { label: lang === 'vi' ? 'Quy trình' : 'Process', href: '#process' },
    { label: t.nav.craft, href: '#craft' },
    { label: lang === 'vi' ? 'Liên hệ' : 'Contact', href: '#contact' },
  ];

  const themeLabel =
    theme === 'dark'
      ? lang === 'vi'
        ? 'Chuyển sang giao diện sáng'
        : 'Switch to light mode'
      : lang === 'vi'
        ? 'Chuyển sang giao diện tối'
        : 'Switch to dark mode';

  return (
    <header className="sticky top-0 z-40 bg-[#F9F5F0]/94 dark:bg-[#16110D]/94 backdrop-blur-md border-b border-[#E6D7C3] dark:border-[#3A2D23] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-16 sm:h-[72px] flex items-center justify-between gap-3 sm:gap-8">
        {/* Zone 1: Brand Logo with high-contrast ring for both light & dark modes */}
        <a
          href="#top"
          className="flex items-center gap-2.5 sm:gap-3 shrink-0 group"
        >
          <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-full p-[2px] bg-[#F9F5F0] ring-1 ring-[#D9C9B4] dark:ring-[#E6D7C3]/80 shadow-sm shrink-0 transition-transform duration-300 group-hover:scale-105">
            <span className="block w-full h-full rounded-full overflow-hidden bg-[#12331E]">
              <img
                src="/assets/aistudio/logo_123_12682af9.png"
                alt="Logo Gáo Xanh"
                className="w-full h-full object-cover object-center scale-[1.4]"
              />
            </span>
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-serif-display text-xl sm:text-[26px] font-semibold tracking-tight text-[#4A3222] dark:text-[#F9F5F0] whitespace-nowrap">
              Gáo Xanh
            </span>
            <span className="mt-0.5 text-[10px] sm:text-[11px] font-medium tracking-[0.04em] text-[#5C735B] dark:text-[#9FC29D] whitespace-nowrap">
              Dám nghĩ dám làm
            </span>
          </span>
        </a>

        {/* Zone 2: Concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#6E5544] dark:text-[#D1BFA9] hover:text-[#4A3222] dark:hover:text-[#F9F5F0] border-b border-transparent hover:border-[#5C735B] dark:hover:border-[#9FC29D] py-1 transition-colors whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Theme Toggle + Language Switcher + QR + Bag + Mobile Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={themeLabel}
            title={themeLabel}
            className="p-2 rounded-lg border border-[#D9C9B4] dark:border-[#4A3A2E] bg-[#F9F5F0] dark:bg-[#231B15] hover:bg-[#E6D7C3]/70 dark:hover:bg-[#33271F] text-[#4A3222] dark:text-[#E6D7C3] transition-colors cursor-pointer shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#E6D7C3]" />
            ) : (
              <Moon className="w-4 h-4 text-[#4A3222]" />
            )}
          </button>

          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center rounded-lg bg-[#E6D7C3]/70 dark:bg-[#2A2019] p-0.5 border border-[#D9C9B4] dark:border-[#4A3A2E]"
          >
            <button
              type="button"
              onClick={() => setLang('vi')}
              aria-pressed={lang === 'vi'}
              className={`px-2 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                lang === 'vi'
                  ? 'bg-[#F9F5F0] dark:bg-[#4A3222] text-[#4A3222] dark:text-[#F9F5F0] shadow-sm'
                  : 'text-[#6E5544] dark:text-[#CBB69D] hover:text-[#4A3222] dark:hover:text-[#F9F5F0]'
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
                  ? 'bg-[#F9F5F0] dark:bg-[#4A3222] text-[#4A3222] dark:text-[#F9F5F0] shadow-sm'
                  : 'text-[#6E5544] dark:text-[#CBB69D] hover:text-[#4A3222] dark:hover:text-[#F9F5F0]'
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
            className="p-2 rounded-lg border border-[#D9C9B4] dark:border-[#4A3A2E] bg-[#F9F5F0] dark:bg-[#231B15] hover:bg-[#E6D7C3]/70 dark:hover:bg-[#33271F] text-[#4A3222] dark:text-[#E6D7C3] transition-colors cursor-pointer shrink-0"
          >
            <QrCode className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={openCart}
            aria-label={t.nav.openBagAria(totalItems)}
            className="inline-flex items-center gap-2 rounded-full bg-[#4A3222] dark:bg-[#E6D7C3] hover:bg-[#362317] dark:hover:bg-[#F9F5F0] text-[#F9F5F0] dark:text-[#2E1E14] px-3 sm:px-4 py-2 text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">{t.nav.bag}</span>
            <span className="tabular-nums text-[#E6D7C3] dark:text-[#5C735B]">
              ({totalItems})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            className="md:hidden p-2 rounded-lg text-[#4A3222] dark:text-[#F9F5F0] hover:bg-[#E6D7C3]/60 dark:hover:bg-[#2A2019] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="md:hidden border-t border-[#E6D7C3] dark:border-[#3A2D23] bg-[#F9F5F0] dark:bg-[#16110D] px-4 py-3 flex flex-col gap-1"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="py-2.5 px-2 text-sm font-medium text-[#4A3222] dark:text-[#EFE4D6] hover:bg-[#E6D7C3]/50 dark:hover:bg-[#231B15] rounded-lg transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
