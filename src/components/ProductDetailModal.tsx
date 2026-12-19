import { useEffect, useState } from 'react';
import { Leaf, Minus, Plus, Ruler, ShoppingBag, Sparkles, X } from 'lucide-react';
import type { BowlSizeId, Product } from '../types';
import { useCart } from '../context/CartContext';
import { PRODUCT_TRANSLATIONS_VI, useLanguage } from '../context/LanguageContext';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onCustomizeSimilar: (sizeId: BowlSizeId) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onCustomizeSimilar,
}: ProductDetailModalProps) {
  const { addStandardProduct, buyStandardProductNow, openCart } = useCart();
  const { lang, t } = useLanguage();
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const loc = lang === 'vi' ? PRODUCT_TRANSLATIONS_VI[product.id] : null;
  const name = loc?.name || product.name;
  const shortTag = loc?.shortTag ?? product.shortTag;
  const dimensions = loc?.dimensions || product.dimensions;
  const weight = loc?.weight || product.weight;
  const capacity = loc?.capacity || product.capacity;
  const material = loc?.material || product.material;
  const description = loc?.description || product.description;
  const careInstructions = loc?.careInstructions || product.careInstructions;
  const ecoImpact = loc?.ecoImpact || product.ecoImpact;

  const handleAdd = () => {
    addStandardProduct(product, quantity);
    onClose();
    openCart();
  };

  const handleBuyNow = () => {
    buyStandardProductNow(product, quantity);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#2E1E14]/55 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#F9F5F0] dark:bg-[#231B15] border border-[#D9C9B4] dark:border-[#4A3A2E] rounded-2xl shadow-2xl grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.pdp.closeAria}
          className="absolute top-3.5 right-3.5 z-10 p-2 rounded-full bg-[#F9F5F0]/90 dark:bg-[#16110D]/90 border border-[#D9C9B4] dark:border-[#4A3A2E] text-[#4A3222] dark:text-[#F9F5F0] hover:bg-[#E6D7C3] dark:hover:bg-[#33271F] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: Image */}
        <div className="md:col-span-6 bg-[#F2EBE1] dark:bg-[#1B1510] flex items-center">
          <img
            src={product.image}
            alt={name}
            referrerPolicy="no-referrer"
            className="w-full h-full min-h-[280px] object-cover"
          />
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C735B] dark:text-[#9FC29D]">
            {t.catalog.categories[product.category]}
            {shortTag ? ` · ${shortTag}` : ''}
          </p>
          <h3
            id="pdp-title"
            className="mt-1.5 text-3xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0] leading-tight"
          >
            {name}
          </h3>
          <p className="mt-2 text-2xl font-semibold text-[#4A3222] dark:text-[#E6D7C3] tabular-nums">
            ${product.price}.00
          </p>

          <p className="mt-4 text-sm text-[#6E5544] dark:text-[#D1BFA9] leading-relaxed">
            {description}
          </p>

          {/* Dimensions & Material Specifications */}
          <dl className="mt-5 py-4 border-y border-[#E6D7C3] dark:border-[#3E3026] grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
            <div>
              <dt className="text-[#705A4A] dark:text-[#BCA68E] flex items-center gap-1">
                <Ruler className="w-3 h-3" />
                {t.pdp.dimensions}
              </dt>
              <dd className="font-semibold text-[#2E1E14] dark:text-[#F9F5F0] mt-0.5">
                {dimensions}
              </dd>
            </div>
            <div>
              <dt className="text-[#705A4A] dark:text-[#BCA68E]">{t.pdp.weight}</dt>
              <dd className="font-semibold text-[#2E1E14] dark:text-[#F9F5F0] mt-0.5 tabular-nums">
                {weight}
              </dd>
            </div>
            {capacity && (
              <div>
                <dt className="text-[#705A4A] dark:text-[#BCA68E]">{t.pdp.capacity}</dt>
                <dd className="font-semibold text-[#2E1E14] dark:text-[#F9F5F0] mt-0.5 tabular-nums">
                  {capacity}
                </dd>
              </div>
            )}
            <div className={capacity ? '' : 'col-span-2'}>
              <dt className="text-[#705A4A] dark:text-[#BCA68E]">{t.pdp.material}</dt>
              <dd className="font-medium text-[#2E1E14] dark:text-[#F9F5F0] mt-0.5">
                {material}
              </dd>
            </div>
          </dl>

          {/* Care Instructions */}
          <div className="mt-4">
            <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#4A3222] dark:text-[#E6D7C3] mb-2">
              {t.pdp.careTitle}
            </h4>
            <ul className="space-y-1 text-xs text-[#6E5544] dark:text-[#D1BFA9] leading-relaxed list-disc pl-4">
              {careInstructions.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>

          {/* Eco Impact Note */}
          <div className="mt-4 rounded-xl bg-[#5C735B]/10 dark:bg-[#5C735B]/20 border border-[#5C735B]/25 dark:border-[#8AB089]/30 p-3 flex items-start gap-2.5 text-xs text-[#3C4F3B] dark:text-[#BFD7BD] leading-relaxed">
            <Leaf className="w-4 h-4 shrink-0 mt-0.5 text-[#5C735B] dark:text-[#9FC29D]" />
            <span>{ecoImpact}</span>
          </div>

          {/* Quantity + Purchase Actions */}
          <div className="mt-6 flex flex-col gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="inline-flex items-center rounded-xl border border-[#D9C9B4] dark:border-[#4A3A2E] bg-[#FFFFFF] dark:bg-[#18120E]">
                <button
                  type="button"
                  aria-label={t.pdp.decreaseQty}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 text-[#4A3222] dark:text-[#EFE4D6] hover:bg-[#F2EBE1] dark:hover:bg-[#2A2019] rounded-l-xl cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-9 text-center text-sm font-semibold tabular-nums text-[#2E1E14] dark:text-[#F9F5F0]">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label={t.pdp.increaseQty}
                  onClick={() => setQuantity((q) => q + 1)}
                  className="p-3 text-[#4A3222] dark:text-[#EFE4D6] hover:bg-[#F2EBE1] dark:hover:bg-[#2A2019] rounded-r-xl cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleBuyNow}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#4A3222] dark:bg-[#6E4B33] hover:bg-[#5C735B] dark:hover:bg-[#5C735B] text-[#F9F5F0] font-semibold text-sm py-3 px-4 transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.pdp.buyNow} · ${(product.price * quantity).toFixed(2)}
              </button>

              <button
                type="button"
                onClick={handleAdd}
                aria-label={t.pdp.addToCart((product.price * quantity).toFixed(2))}
                title={t.pdp.addToCart((product.price * quantity).toFixed(2))}
                className="p-3 rounded-xl border border-[#D9C9B4] dark:border-[#4A3A2E] bg-[#FFFFFF] dark:bg-[#18120E] hover:bg-[#E6D7C3]/60 dark:hover:bg-[#33271F] text-[#4A3222] dark:text-[#EFE4D6] transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] font-medium text-[#5C735B] dark:text-[#9FC29D]">
              {t.cart.innerCityFreeShipNote}
            </p>

            {product.customizable && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onCustomizeSimilar(product.defaultBowlSize || 'medium');
                }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#4A3222]/30 dark:border-[#E6D7C3]/35 hover:border-[#4A3222] dark:hover:border-[#E6D7C3] hover:bg-[#E6D7C3]/40 dark:hover:bg-[#33271F] text-[#4A3222] dark:text-[#EFE4D6] font-semibold text-xs py-2.5 px-4 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#5C735B] dark:text-[#9FC29D]" />
                {t.pdp.customizeSimilar}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
