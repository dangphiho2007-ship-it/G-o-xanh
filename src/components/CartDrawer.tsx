import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { PRODUCT_TRANSLATIONS_VI, useLanguage } from '../context/LanguageContext';
import { FREE_SHIPPING_THRESHOLD } from '../data/products';

export function CartDrawer() {
  const {
    items,
    isOpen,
    totalItems,
    subtotal,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { lang, t } = useLanguage();

  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [orderNumber, setOrderNumber] = useState('');
  const [form, setForm] = useState({ name: '', email: '', address: '', postal: '' });

  useEffect(() => {
    if (!isOpen) {
      const timer = window.setTimeout(() => {
        if (step === 'confirmed') setStep('bag');
      }, 250);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen, step]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  const shippingCost = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : 7;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const orderTotal = subtotal + shippingCost;

  const handlePlaceOrder = (e: FormEvent) => {
    e.preventDefault();
    const num = `GX-${Math.floor(1040 + Math.random() * 8900)}`;
    setOrderNumber(num);
    clearCart();
    setStep('confirmed');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.nav.bag}
      className="fixed inset-0 z-50 flex justify-end bg-[#2E1E14]/50 backdrop-blur-[2px]"
      onClick={closeCart}
    >
      <aside
        className="w-full max-w-md bg-[#F9F5F0] h-full flex flex-col border-l border-[#D9C9B4] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-[#E6D7C3] flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-[#2E1E14] leading-none">
              {step === 'bag'
                ? t.cart.titleBag(totalItems)
                : step === 'checkout'
                  ? t.cart.titleCheckout
                  : t.cart.titleConfirmed}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label={t.cart.closeAria}
            className="p-2 rounded-full text-[#4A3222] hover:bg-[#E6D7C3]/70 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress Strip */}
        {step === 'bag' && items.length > 0 && (
          <div className="px-5 py-3 bg-[#F2EBE1] border-b border-[#E6D7C3]">
            <div className="flex items-center gap-2 text-xs text-[#4A3222] mb-1.5">
              <Truck className="w-3.5 h-3.5 text-[#5C735B] shrink-0" />
              {remainingForFree === 0 ? (
                <span className="font-semibold text-[#5C735B]">
                  {t.cart.freeShippingUnlocked}
                </span>
              ) : (
                <span>{t.cart.freeShippingRemaining(remainingForFree.toFixed(2))}</span>
              )}
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#E6D7C3] overflow-hidden">
              <div
                className="h-full bg-[#5C735B] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {step === 'confirmed' ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4">
              <CheckCircle2 className="w-14 h-14 text-[#5C735B] mb-4" />
              <h3 className="text-3xl font-semibold text-[#2E1E14]">
                {t.cart.thankYou(form.name)}
              </h3>
              <p className="mt-2 text-sm text-[#6E5544] leading-relaxed">
                {t.cart.orderRecordedPre}
                <strong className="text-[#4A3222] tabular-nums">{orderNumber}</strong>
                {t.cart.orderRecordedMid}
                <span className="font-medium text-[#4A3222]">{form.email}</span>
                {t.cart.orderRecordedPost}
              </p>
              <button
                type="button"
                onClick={() => {
                  setStep('bag');
                  closeCart();
                }}
                className="mt-6 rounded-xl bg-[#4A3222] hover:bg-[#5C735B] text-[#F9F5F0] text-sm font-semibold px-6 py-3 transition-colors cursor-pointer"
              >
                {t.cart.continueExploring}
              </button>
            </div>
          ) : step === 'checkout' ? (
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
              <p className="text-xs text-[#6E5544] leading-relaxed">{t.cart.checkoutNote}</p>
              <div>
                <label className="block text-xs font-semibold text-[#4A3222] mb-1">
                  {t.cart.fullName}
                </label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder={t.cart.namePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFFFF] border border-[#D9C9B4] text-sm text-[#2E1E14] focus:border-[#5C735B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4A3222] mb-1">
                  {t.cart.email}
                </label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder={t.cart.emailPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFFFF] border border-[#D9C9B4] text-sm text-[#2E1E14] focus:border-[#5C735B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4A3222] mb-1">
                  {t.cart.address}
                </label>
                <input
                  required
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder={t.cart.addressPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFFFF] border border-[#D9C9B4] text-sm text-[#2E1E14] focus:border-[#5C735B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4A3222] mb-1">
                  {t.cart.postalCode}
                </label>
                <input
                  required
                  type="text"
                  value={form.postal}
                  onChange={(e) => setForm({ ...form, postal: e.target.value })}
                  placeholder={t.cart.postalPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFFFF] border border-[#D9C9B4] text-sm text-[#2E1E14] focus:border-[#5C735B] focus:outline-none"
                />
              </div>
            </form>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4">
              <ShoppingBag className="w-11 h-11 text-[#CBB69D] mb-3" />
              <h3 className="text-2xl font-semibold text-[#2E1E14]">{t.cart.emptyTitle}</h3>
              <p className="mt-1.5 text-sm text-[#6E5544] max-w-xs">{t.cart.emptyBody}</p>
              <a
                href="#customizer"
                onClick={closeCart}
                className="mt-5 rounded-xl bg-[#4A3222] hover:bg-[#5C735B] text-[#F9F5F0] text-sm font-semibold px-5 py-2.5 transition-colors"
              >
                {t.cart.emptyCta}
              </a>
            </div>
          ) : (
            <ul className="divide-y divide-[#E6D7C3]">
              {items.map((item) => {
                const displayName = item.isCustom && item.customMeta
                  ? t.cart.customName(t.customizer.sizeLabels[item.customMeta.sizeId])
                  : lang === 'vi'
                    ? PRODUCT_TRANSLATIONS_VI[item.productId]?.name || item.name
                    : item.name;
                const displayCategory = item.isCustom
                  ? t.cart.customCategoryLabel
                  : t.catalog.categories[
                      item.category as keyof typeof t.catalog.categories
                    ] || item.category;
                const fontLabel = item.customMeta?.engravingFontId
                  ? t.customizer.fontFull[item.customMeta.engravingFontId]
                  : item.customMeta?.engravingFontLabel || '';

                return (
                  <li key={item.cartItemId} className="py-4 first:pt-0 flex gap-3.5">
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#F2EBE1] border border-[#D9C9B4] shrink-0">
                      <img
                        src={item.thumbnail}
                        alt={displayName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C735B]">
                            {displayCategory}
                          </p>
                          <h4 className="text-sm font-semibold text-[#2E1E14] leading-snug">
                            {displayName}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.cartItemId)}
                          aria-label={t.cart.removeAria(displayName)}
                          className="p-1 text-[#705A4A] hover:text-[#8C3B2B] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Custom bowl configuration summary */}
                      {item.isCustom && item.customMeta && (
                        <div className="mt-1.5 space-y-0.5 text-[11px] text-[#6E5544]">
                          <p className="tabular-nums">
                            {t.cart.sizeMeta(
                              item.customMeta.diameterCm,
                              item.customMeta.radiusCm
                            )}
                          </p>
                          {item.customMeta.engravingText && (
                            <p className="truncate">
                              {t.cart.engravingMeta(item.customMeta.engravingText, fontLabel)}
                            </p>
                          )}
                          {item.customMeta.hasCustomImage && (
                            <p className="truncate">
                              {t.cart.inlayMeta(
                                item.customMeta.uploadedImageName || t.cart.defaultArtworkName
                              )}
                            </p>
                          )}
                        </div>
                      )}

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-[#D9C9B4] bg-[#FFFFFF]">
                          <button
                            type="button"
                            aria-label={t.cart.decreaseQty}
                            onClick={() => updateQuantity(item.cartItemId, -1)}
                            className="px-2 py-1 text-[#4A3222] hover:bg-[#F2EBE1] rounded-l-lg cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold tabular-nums text-[#2E1E14]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={t.cart.increaseQty}
                            onClick={() => updateQuantity(item.cartItemId, 1)}
                            className="px-2 py-1 text-[#4A3222] hover:bg-[#F2EBE1] rounded-r-lg cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-[#2E1E14] tabular-nums">
                          ${(item.unitPrice * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Drawer Footer */}
        {step !== 'confirmed' && items.length > 0 && (
          <div className="px-5 py-4 border-t border-[#E6D7C3] bg-[#F2EBE1] space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#6E5544]">
                <span>{t.cart.subtotal}</span>
                <span className="tabular-nums font-medium">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#6E5544]">
                <span>{t.cart.ecoShipping}</span>
                <span className="tabular-nums font-medium">
                  {shippingCost === 0 ? t.cart.free : `$${shippingCost.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#2E1E14] pt-2 border-t border-[#D9C9B4]">
                <span>{t.cart.total}</span>
                <span className="tabular-nums">${orderTotal.toFixed(2)}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full rounded-xl bg-[#4A3222] hover:bg-[#5C735B] text-[#F9F5F0] font-semibold text-sm py-3.5 transition-colors cursor-pointer"
              >
                {t.cart.proceedToCheckout}
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="rounded-xl border border-[#D9C9B4] bg-[#F9F5F0] text-[#4A3222] font-semibold text-sm px-4 py-3.5 hover:bg-[#E6D7C3] transition-colors cursor-pointer"
                >
                  {t.cart.back}
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="flex-1 rounded-xl bg-[#5C735B] hover:bg-[#475B46] text-[#F9F5F0] font-semibold text-sm py-3.5 transition-colors cursor-pointer"
                >
                  {t.cart.confirmOrder(orderTotal.toFixed(2))}
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
