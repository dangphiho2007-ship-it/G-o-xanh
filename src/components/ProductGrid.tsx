import { useMemo, useState } from 'react';
import { Leaf, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import { PRODUCT_CATEGORIES, PRODUCTS } from '../data/products';
import type { Product, ProductCategory } from '../types';
import { useCart } from '../context/CartContext';
import { PRODUCT_TRANSLATIONS_VI, useLanguage } from '../context/LanguageContext';
import { Reveal } from './Reveal';

interface ProductGridProps {
  onSelectProduct: (product: Product) => void;
}

export function ProductGrid({ onSelectProduct }: ProductGridProps) {
  const { addStandardProduct, buyStandardProductNow } = useCart();
  const { lang, t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('All');

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'All') return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  return (
    <section
      id="shop"
      className="py-20 md:py-28 px-4 sm:px-6 lg:px-10 bg-[#F9F5F0] dark:bg-[#16110D] transition-colors"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header & Filter Bar */}
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 md:mb-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C735B] dark:text-[#9FC29D] mb-2">
              {t.catalog.eyebrow}
            </p>
            <h2 className="text-4xl sm:text-5xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0] leading-[1.06] tracking-tight">
              {t.catalog.title}
            </h2>
          </div>

          {/* Interactive category filter control */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 md:pb-0">
            <SlidersHorizontal className="w-4 h-4 text-[#705A4A] dark:text-[#BCA68E] mr-1 shrink-0 hidden sm:block" />
            {PRODUCT_CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#4A3222] dark:bg-[#E6D7C3] text-[#F9F5F0] dark:text-[#2E1E14]'
                      : 'bg-[#E6D7C3]/65 dark:bg-[#2A2019] text-[#4A3222] dark:text-[#EFE4D6] hover:bg-[#E6D7C3] dark:hover:bg-[#3A2D23]'
                  }`}
                >
                  {t.catalog.categories[category]}
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Uniform 3-Column Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {filteredProducts.map((product, idx) => {
            const loc = lang === 'vi' ? PRODUCT_TRANSLATIONS_VI[product.id] : null;
            const name = loc?.name || product.name;
            const shortTag = loc?.shortTag ?? product.shortTag;
            const dimensions = loc?.dimensions || product.dimensions;
            const ecoImpact = loc?.ecoImpact || product.ecoImpact;

            return (
              <Reveal key={product.id} delayMs={(idx % 3) * 80} className="h-full">
                <article className="group h-full flex flex-col bg-[#FFFFFF] dark:bg-[#231B15] border border-[#E6D7C3] dark:border-[#3E3026] rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#4A3222]/10 dark:hover:shadow-black/35">
                  {/* Product Image (4:3 uniform aspect ratio) */}
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="card-sheen relative block w-full aspect-[4/3] overflow-hidden bg-[#F2EBE1] dark:bg-[#1B1510] text-left cursor-pointer"
                  >
                    <img
                      src={product.image}
                      alt={name}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
                    />
                    {shortTag && (
                      <span className="absolute top-3 left-3 text-[11px] font-semibold tracking-wide text-[#F9F5F0] bg-[#4A3222]/85 backdrop-blur-sm px-2.5 py-1 rounded">
                        {shortTag}
                      </span>
                    )}
                  </button>

                  {/* Card Body */}
                  <div className="flex flex-col flex-1 p-5">
                    <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#705A4A] dark:text-[#BCA68E]">
                      <span className="whitespace-nowrap">
                        {t.catalog.categories[product.category]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{dimensions.split('·')[0].trim()}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="mt-1.5 text-left cursor-pointer"
                    >
                      <h3 className="font-sans text-base font-semibold text-[#2E1E14] dark:text-[#F9F5F0] group-hover:text-[#5C735B] dark:group-hover:text-[#9FC29D] transition-colors leading-snug">
                        {name}
                      </h3>
                    </button>

                    <p className="mt-2 text-xs text-[#5C735B] dark:text-[#9FC29D] flex items-start gap-1.5 leading-relaxed">
                      <Leaf className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{ecoImpact}</span>
                    </p>

                    {/* Aligned Price & CTA Footer */}
                    <div className="mt-auto pt-5 flex items-center justify-between gap-3 border-t border-[#F2EBE1] dark:border-[#3A2D23]">
                      <span className="text-[17px] font-semibold text-[#2E1E14] dark:text-[#F9F5F0] tabular-nums">
                        ${product.price}.00
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="text-xs font-semibold text-[#6E5544] dark:text-[#D1BFA9] hover:text-[#4A3222] dark:hover:text-[#F9F5F0] px-2 py-2 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {t.catalog.details}
                        </button>
                        <button
                          type="button"
                          onClick={() => addStandardProduct(product, 1)}
                          aria-label={t.catalog.addToCart}
                          title={t.catalog.addToCart}
                          className="p-2 rounded-lg border border-[#D9C9B4] dark:border-[#4A3A2E] text-[#4A3222] dark:text-[#EFE4D6] hover:bg-[#E6D7C3]/70 dark:hover:bg-[#33271F] transition-colors cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => buyStandardProductNow(product, 1)}
                          className="inline-flex items-center justify-center rounded-lg bg-[#4A3222] dark:bg-[#6E4B33] hover:bg-[#5C735B] dark:hover:bg-[#5C735B] text-[#F9F5F0] text-xs font-semibold px-3.5 py-2 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {t.cart.buyNow}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
