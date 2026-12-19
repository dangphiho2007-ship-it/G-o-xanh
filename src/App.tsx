import { useEffect, useState } from 'react';
import { ArrowRight, Check, Droplets, Leaf, Sparkles, Sun, X } from 'lucide-react';
import { CartProvider, useCart } from './context/CartContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { ProductGrid } from './components/ProductGrid';
import { BowlCustomizer } from './components/BowlCustomizer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { QrCodeModal } from './components/QrCodeModal';
import { Reveal } from './components/Reveal';
import { MusicPlayer } from './components/MusicPlayer';
import { ProcessSection } from './components/ProcessSection';
import { TeamSection } from './components/TeamSection';
import { ContactSection } from './components/ContactSection';
import { ASSETS } from './data/products';
import type { BowlSizeId, Product } from './types';

const HERO_SLIDES = [
  ASSETS.heroBowls,
  ASSETS.largeSoupBowl,
  ASSETS.hangingPlanter,
] as const;

function CartToast() {
  const { toastMessage, dismissToast, openCart } = useCart();
  const { t } = useLanguage();
  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 sm:bottom-5 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md bg-[#2E1E14] text-[#F9F5F0] border border-[#5C735B]/40 rounded-xl shadow-xl px-4 py-3 flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2.5 text-sm min-w-0">
        <Check className="w-4 h-4 text-[#8AB089] shrink-0" />
        <span className="truncate">{toastMessage}</span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            dismissToast();
            openCart();
          }}
          className="text-xs font-semibold text-[#E6D7C3] hover:text-[#FFFFFF] underline underline-offset-2 cursor-pointer whitespace-nowrap"
        >
          {t.toast.viewBag}
        </button>
        <button
          type="button"
          onClick={dismissToast}
          aria-label={t.toast.dismissAria}
          className="p-1 text-[#CBB69D] hover:text-[#FFFFFF] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

function Storefront() {
  const { lang, t } = useLanguage();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [preferredBowlSize, setPreferredBowlSize] = useState<BowlSizeId | null>(null);
  const [qrOpen, setQrOpen] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);

    return () => window.clearInterval(timer);
  }, []);

  const jumpToCustomizer = (sizeId?: BowlSizeId) => {
    if (sizeId) setPreferredBowlSize(sizeId);
    const el = document.getElementById('customizer');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F9F5F0] dark:bg-[#16110D] text-[#4A3222] dark:text-[#EFE4D6] transition-colors">
      <Navbar onOpenQr={() => setQrOpen(true)} />

      <main className="flex-1">
        {/* Hero Section with Crossfading Ken Burns Slideshow */}
        <section className="relative w-full min-h-[540px] sm:min-h-[600px] lg:min-h-[660px] flex items-center overflow-hidden bg-[#2E1E14]">
          {HERO_SLIDES.map((src, idx) => {
            const isActive = idx === activeSlide;
            return (
              <img
                key={src}
                src={src}
                alt={idx === 0 ? t.hero.imageAlt : ''}
                aria-hidden={idx !== 0}
                referrerPolicy="no-referrer"
                className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-[1600ms] ease-in-out ${
                  isActive ? 'opacity-100 animate-ken-burns' : 'opacity-0 scale-105'
                }`}
              />
            );
          })}

          {/* Warm drifting sunlight shimmer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-y-24 -left-1/3 w-2/3 bg-gradient-to-r from-transparent via-[#F9E7CC]/25 to-transparent blur-2xl animate-sunbeam"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#2E1E14]/88 via-[#2E1E14]/58 to-[#2E1E14]/22" />

          <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 md:py-24">
            <div className="max-w-2xl">
              <p className="hero-stagger-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#E6D7C3] mb-4">
                {t.hero.eyebrow}
              </p>
              <h1 className="hero-stagger-2 text-5xl sm:text-6xl lg:text-7xl font-semibold text-[#F9F5F0] leading-[1.04] tracking-tight text-balance">
                {t.hero.title}
              </h1>
              <p className="hero-stagger-3 mt-5 text-base sm:text-lg text-[#F2EBE1]/90 leading-relaxed max-w-xl">
                {t.hero.subtitle}
              </p>

              <div className="hero-stagger-4 mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => jumpToCustomizer('medium')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#F9F5F0] hover:bg-[#E6D7C3] text-[#4A3222] font-semibold text-sm px-6 py-3.5 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4 text-[#5C735B]" />
                  {t.hero.ctaPrimary}
                </button>
                <a
                  href="#shop"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#F9F5F0]/65 hover:border-[#F9F5F0] hover:bg-[#F9F5F0]/10 text-[#F9F5F0] font-semibold text-sm px-6 py-3.5 transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap"
                >
                  {t.hero.ctaSecondary}
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Subtle Slide Indicators */}
          <div className="absolute bottom-6 right-6 sm:right-10 z-20 flex items-center gap-2">
            {HERO_SLIDES.map((src, idx) => {
              const isActive = idx === activeSlide;
              return (
                <button
                  key={src}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={
                    lang === 'vi'
                      ? `Xem ảnh ${idx + 1}`
                      : lang === 'ru'
                        ? `Слайд ${idx + 1}`
                        : lang === 'zh'
                          ? `查看图片 ${idx + 1}`
                          : `View slide ${idx + 1}`
                  }
                  aria-current={isActive ? 'true' : undefined}
                  className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${
                    isActive
                      ? 'w-8 bg-[#F9F5F0]'
                      : 'w-2.5 bg-[#F9F5F0]/40 hover:bg-[#F9F5F0]/70'
                  }`}
                />
              );
            })}
          </div>
        </section>

        {/* Product Catalog */}
        <ProductGrid onSelectProduct={setSelectedProduct} />

        {/* Signature Interactive Customizer */}
        <BowlCustomizer preferredSize={preferredBowlSize} />

        {/* Product Crafting Process */}
        <ProcessSection />

        {/* Craftsmanship & Care Section */}
        <section id="craft" className="py-20 md:py-24 px-4 sm:px-6 lg:px-10 bg-[#F9F5F0] dark:bg-[#16110D] transition-colors">
          <div className="max-w-7xl mx-auto">
            <Reveal className="max-w-2xl mb-12">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C735B] dark:text-[#9FC29D] mb-2">
                {t.craft.eyebrow}
              </p>
              <h2 className="text-4xl sm:text-5xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0] leading-[1.06] tracking-tight">
                {t.craft.title}
              </h2>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10 pt-8 border-t border-[#E6D7C3] dark:border-[#3A2D23]">
              <Reveal delayMs={0}>
                <Leaf className="w-6 h-6 text-[#5C735B] dark:text-[#9FC29D] mb-4 animate-float-soft" />
                <h3 className="text-2xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0]">{t.craft.pillar1Title}</h3>
                <p className="mt-2 text-sm text-[#6E5544] dark:text-[#D1BFA9] leading-relaxed">
                  {t.craft.pillar1Body}
                </p>
              </Reveal>

              <Reveal delayMs={100}>
                <Droplets className="w-6 h-6 text-[#5C735B] dark:text-[#9FC29D] mb-4 animate-float-soft [animation-delay:1.2s]" />
                <h3 className="text-2xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0]">{t.craft.pillar2Title}</h3>
                <p className="mt-2 text-sm text-[#6E5544] dark:text-[#D1BFA9] leading-relaxed">
                  {t.craft.pillar2Body}
                </p>
              </Reveal>

              <Reveal delayMs={200}>
                <div id="care">
                  <Sun className="w-6 h-6 text-[#5C735B] dark:text-[#9FC29D] mb-4 animate-float-soft [animation-delay:2.4s]" />
                  <h3 className="text-2xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0]">{t.craft.pillar3Title}</h3>
                  <p className="mt-2 text-sm text-[#6E5544] dark:text-[#D1BFA9] leading-relaxed">
                    {t.craft.pillar3Body}
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Team & Faculty Mentor */}
        <TeamSection />

        {/* Contact Section */}
        <ContactSection />
      </main>

      {/* Footer */}
      <footer className="bg-[#4A3222] dark:bg-[#110D0A] dark:border-t dark:border-[#3A2D23] text-[#E6D7C3] py-12 px-4 sm:px-6 lg:px-10 transition-colors">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-full p-[2px] bg-[#F9F5F0] ring-1 ring-[#E6D7C3]/75 shadow-md shrink-0">
              <span className="block w-full h-full rounded-full overflow-hidden bg-[#12331E]">
                <img
                  src="/assets/aistudio/logo_123_12682af9.png"
                  alt="Logo Gáo Xanh"
                  className="w-full h-full object-cover object-center scale-[1.4]"
                />
              </span>
            </span>
            <div>
              <p className="font-serif-display text-2xl font-semibold text-[#F9F5F0] leading-tight">
                Gáo Xanh
              </p>
              <p className="text-[11px] font-medium tracking-[0.04em] text-[#9FC29D] mt-0.5">
                Dám nghĩ dám làm
              </p>
              <p className="mt-1 text-xs text-[#D6C3AC]">{t.footer.tagline}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium">
            <a href="#shop" className="hover:text-[#F9F5F0] transition-colors">
              {t.footer.shop}
            </a>
            <a href="#customizer" className="hover:text-[#F9F5F0] transition-colors">
              {t.footer.customizer}
            </a>
            <a href="#process" className="hover:text-[#F9F5F0] transition-colors">
              {t.footer.process}
            </a>
            <a href="#craft" className="hover:text-[#F9F5F0] transition-colors">
              {t.footer.craft}
            </a>
            <a href="#team" className="hover:text-[#F9F5F0] transition-colors">
              {t.footer.team}
            </a>
            <a href="#contact" className="hover:text-[#F9F5F0] transition-colors">
              {t.footer.contact}
            </a>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-[#F9F5F0]/12 flex flex-col sm:flex-row justify-between gap-2 text-[11px] text-[#CBB69D]">
          <span>{t.footer.copyright}</span>
          <span>{t.footer.shippingNote}</span>
        </div>
      </footer>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onCustomizeSimilar={(size) => jumpToCustomizer(size)}
      />
      <QrCodeModal isOpen={qrOpen} onClose={() => setQrOpen(false)} />
      <CartDrawer />
      <CartToast />
      <MusicPlayer />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <CartProvider>
          <Storefront />
        </CartProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
