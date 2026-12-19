import { useState } from 'react';
import { ArrowRight, Check, Droplets, Leaf, Sparkles, Sun, X } from 'lucide-react';
import { CartProvider, useCart } from './context/CartContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { Navbar } from './components/Navbar';
import { ProductGrid } from './components/ProductGrid';
import { BowlCustomizer } from './components/BowlCustomizer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { FooterQrBadge, QrCodeModal } from './components/QrCodeModal';
import { ASSETS } from './data/products';
import type { BowlSizeId, Product } from './types';

function CartToast() {
  const { toastMessage, dismissToast, openCart } = useCart();
  const { t } = useLanguage();
  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md bg-[#2E1E14] text-[#F9F5F0] border border-[#5C735B]/40 rounded-xl shadow-xl px-4 py-3 flex items-center justify-between gap-3"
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
  const { t } = useLanguage();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [preferredBowlSize, setPreferredBowlSize] = useState<BowlSizeId | null>(null);
  const [qrOpen, setQrOpen] = useState(false);

  const jumpToCustomizer = (sizeId?: BowlSizeId) => {
    if (sizeId) setPreferredBowlSize(sizeId);
    const el = document.getElementById('customizer');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F9F5F0] text-[#4A3222]">
      <Navbar onOpenQr={() => setQrOpen(true)} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative w-full min-h-[540px] sm:min-h-[600px] lg:min-h-[660px] flex items-center overflow-hidden bg-[#2E1E14]">
          <img
            src={ASSETS.heroBowls}
            alt={t.hero.imageAlt}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2E1E14]/88 via-[#2E1E14]/58 to-[#2E1E14]/22" />

          <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-16 md:py-24">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E6D7C3] mb-4">
                {t.hero.eyebrow}
              </p>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-semibold text-[#F9F5F0] leading-[1.04] tracking-tight text-balance">
                {t.hero.title}
              </h1>
              <p className="mt-5 text-base sm:text-lg text-[#F2EBE1]/90 leading-relaxed max-w-xl">
                {t.hero.subtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => jumpToCustomizer('medium')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#F9F5F0] hover:bg-[#E6D7C3] text-[#4A3222] font-semibold text-sm px-6 py-3.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4 text-[#5C735B]" />
                  {t.hero.ctaPrimary}
                </button>
                <a
                  href="#shop"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#F9F5F0]/65 hover:border-[#F9F5F0] hover:bg-[#F9F5F0]/10 text-[#F9F5F0] font-semibold text-sm px-6 py-3.5 transition-colors whitespace-nowrap"
                >
                  {t.hero.ctaSecondary}
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Product Catalog */}
        <ProductGrid onSelectProduct={setSelectedProduct} />

        {/* Signature Interactive Customizer */}
        <BowlCustomizer preferredSize={preferredBowlSize} />

        {/* Craftsmanship & Care Section */}
        <section id="craft" className="py-20 md:py-24 px-4 sm:px-6 lg:px-10 bg-[#F9F5F0]">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C735B] mb-2">
                {t.craft.eyebrow}
              </p>
              <h2 className="text-4xl sm:text-5xl font-semibold text-[#2E1E14] leading-[1.06] tracking-tight">
                {t.craft.title}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10 pt-8 border-t border-[#E6D7C3]">
              <div>
                <Leaf className="w-6 h-6 text-[#5C735B] mb-4" />
                <h3 className="text-2xl font-semibold text-[#2E1E14]">{t.craft.pillar1Title}</h3>
                <p className="mt-2 text-sm text-[#6E5544] leading-relaxed">
                  {t.craft.pillar1Body}
                </p>
              </div>

              <div>
                <Droplets className="w-6 h-6 text-[#5C735B] mb-4" />
                <h3 className="text-2xl font-semibold text-[#2E1E14]">{t.craft.pillar2Title}</h3>
                <p className="mt-2 text-sm text-[#6E5544] leading-relaxed">
                  {t.craft.pillar2Body}
                </p>
              </div>

              <div id="care">
                <Sun className="w-6 h-6 text-[#5C735B] mb-4" />
                <h3 className="text-2xl font-semibold text-[#2E1E14]">{t.craft.pillar3Title}</h3>
                <p className="mt-2 text-sm text-[#6E5544] leading-relaxed">
                  {t.craft.pillar3Body}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#4A3222] text-[#E6D7C3] py-12 px-4 sm:px-6 lg:px-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="flex flex-col gap-5">
            <div>
              <p className="font-serif-display text-2xl font-semibold text-[#F9F5F0]">Gáo Xanh</p>
              <p className="mt-1 text-xs text-[#CBB69D]">{t.footer.tagline}</p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs font-medium">
              <a href="#shop" className="hover:text-[#F9F5F0] transition-colors">
                {t.footer.shop}
              </a>
              <a href="#customizer" className="hover:text-[#F9F5F0] transition-colors">
                {t.footer.customizer}
              </a>
              <a href="#craft" className="hover:text-[#F9F5F0] transition-colors">
                {t.footer.craft}
              </a>
              <a href="#care" className="hover:text-[#F9F5F0] transition-colors">
                {t.footer.care}
              </a>
            </div>
          </div>

          <FooterQrBadge onOpenModal={() => setQrOpen(true)} />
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
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <CartProvider>
        <Storefront />
      </CartProvider>
    </LanguageProvider>
  );
}
