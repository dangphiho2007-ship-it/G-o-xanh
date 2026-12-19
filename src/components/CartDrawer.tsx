import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import {
  getProductTranslation,
  useLanguage,
} from '../context/LanguageContext';
import {
  formatVnd,
  FREE_SHIPPING_THRESHOLD,
  PRODUCTS,
  STANDARD_SHIPPING_FEE,
} from '../data/products';

interface PromoRule {
  code: string;
  type: 'percent' | 'fixed' | 'freeship';
  value: number;
  minSpend?: number;
}

const PROMO_CODES: Record<string, PromoRule> = {
  GAOXANH10: { code: 'GAOXANH10', type: 'percent', value: 10 },
  XANH10K: { code: 'XANH10K', type: 'fixed', value: 10000, minSpend: 50000 },
  FREESHIP: { code: 'FREESHIP', type: 'freeship', value: 0 },
};

interface OrderReceipt {
  orderNumber: string;
  name: string;
  email: string;
  phone: string;
  fullAddress: string;
  promoCode?: string;
  total: number;
}

export function CartDrawer() {
  const {
    items,
    isOpen,
    drawerStep: step,
    setDrawerStep: setStep,
    totalItems,
    subtotal,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { lang, t } = useLanguage();

  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    ward: '',
    city: '',
  });

  // Promo code state
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<PromoRule | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      const timer = window.setTimeout(() => {
        if (step === 'confirmed') setStep('bag');
      }, 250);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen, step, setStep]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  // Discount & shipping calculation
  let discountAmount = 0;
  let promoFreeShip = false;
  if (appliedPromo && subtotal > 0) {
    if (appliedPromo.minSpend && subtotal < appliedPromo.minSpend) {
      discountAmount = 0;
    } else if (appliedPromo.type === 'percent') {
      discountAmount = Math.round(subtotal * (appliedPromo.value / 100));
    } else if (appliedPromo.type === 'fixed') {
      discountAmount = Math.min(subtotal, appliedPromo.value);
    } else if (appliedPromo.type === 'freeship') {
      promoFreeShip = true;
    }
  }

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const shippingCost =
    subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 || promoFreeShip
      ? 0
      : STANDARD_SHIPPING_FEE;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const orderTotal = Math.round(discountedSubtotal + shippingCost);

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    setPromoError(null);
    if (!code) return;
    const rule = PROMO_CODES[code];
    if (!rule) {
      setAppliedPromo(null);
      setPromoError(t.cart.promoInvalid);
      return;
    }
    if (rule.minSpend && subtotal < rule.minSpend) {
      setAppliedPromo(null);
      setPromoError(t.cart.promoMinSpend(formatVnd(rule.minSpend)));
      return;
    }
    setAppliedPromo(rule);
    setPromoInput(rule.code);
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoInput('');
    setPromoError(null);
  };

  const appliedPromoMessage = appliedPromo
    ? appliedPromo.type === 'percent'
      ? t.cart.promoAppliedPct(appliedPromo.code, appliedPromo.value)
      : appliedPromo.type === 'fixed'
        ? t.cart.promoAppliedAmount(appliedPromo.code, formatVnd(appliedPromo.value))
        : t.cart.promoAppliedShip(appliedPromo.code)
    : null;

  const handlePlaceOrder = (e: FormEvent) => {
    e.preventDefault();
    const num = `GX-${Math.floor(1040 + Math.random() * 8900)}`;
    setReceipt({
      orderNumber: num,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      fullAddress: [form.address.trim(), form.ward.trim(), form.city.trim()]
        .filter(Boolean)
        .join(', '),
      promoCode: appliedPromo?.code,
      total: orderTotal,
    });
    clearCart();
    setAppliedPromo(null);
    setPromoInput('');
    setPromoError(null);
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
        className="w-full max-w-md bg-[#F9F5F0] dark:bg-[#1E1712] h-full flex flex-col border-l border-[#D9C9B4] dark:border-[#3E3026] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-[#E6D7C3] dark:border-[#3A2D23] flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0] leading-none">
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
            className="p-2 rounded-full text-[#4A3222] dark:text-[#EFE4D6] hover:bg-[#E6D7C3]/70 dark:hover:bg-[#33271F] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress Strip */}
        {step === 'bag' && items.length > 0 && (
          <div className="px-5 py-3 bg-[#F2EBE1] dark:bg-[#251D17] border-b border-[#E6D7C3] dark:border-[#3A2D23]">
            <div className="flex items-center gap-2 text-xs text-[#4A3222] dark:text-[#EFE4D6] mb-1.5">
              <Truck className="w-3.5 h-3.5 text-[#5C735B] dark:text-[#9FC29D] shrink-0" />
              {remainingForFree === 0 ? (
                <span className="font-semibold text-[#5C735B] dark:text-[#9FC29D]">
                  {t.cart.freeShippingUnlocked}
                </span>
              ) : (
                <span>{t.cart.freeShippingRemaining(formatVnd(remainingForFree))}</span>
              )}
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#E6D7C3] dark:bg-[#3A2D23] overflow-hidden">
              <div
                className="h-full bg-[#5C735B] dark:bg-[#8AB089] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] font-medium text-[#5C735B] dark:text-[#9FC29D]">
              {t.cart.innerCityFreeShipNote}
            </p>
          </div>
        )}

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {step === 'confirmed' && receipt ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-3">
              <CheckCircle2 className="w-14 h-14 text-[#5C735B] dark:text-[#9FC29D] mb-4" />
              <h3 className="text-3xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0]">
                {t.cart.thankYou(receipt.name)}
              </h3>
              <p className="mt-2 text-sm text-[#6E5544] dark:text-[#D1BFA9] leading-relaxed">
                {t.cart.orderRecordedPre}
                <strong className="text-[#4A3222] dark:text-[#F9F5F0] tabular-nums">
                  {receipt.orderNumber}
                </strong>
                {t.cart.orderRecordedMid}
                <span className="font-medium text-[#4A3222] dark:text-[#F9F5F0]">
                  {receipt.email}
                </span>
                {t.cart.orderRecordedPost}
              </p>

              <div className="mt-5 w-full rounded-xl bg-[#F2EBE1] dark:bg-[#261E18] border border-[#D9C9B4] dark:border-[#3E3026] p-4 text-left text-xs space-y-1.5">
                <div className="flex justify-between gap-2">
                  <span className="text-[#705A4A] dark:text-[#BCA68E]">{t.cart.receiptCustomer}:</span>
                  <span className="font-semibold text-[#2E1E14] dark:text-[#F9F5F0]">
                    {receipt.name}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#705A4A] dark:text-[#BCA68E]">{t.cart.receiptPhone}:</span>
                  <span className="font-semibold text-[#2E1E14] dark:text-[#F9F5F0] tabular-nums">
                    {receipt.phone}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#705A4A] dark:text-[#BCA68E] shrink-0">
                    {t.cart.receiptAddress}:
                  </span>
                  <span className="font-medium text-[#2E1E14] dark:text-[#F9F5F0] text-right">
                    {receipt.fullAddress}
                  </span>
                </div>
                {receipt.promoCode && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#705A4A] dark:text-[#BCA68E]">{t.cart.receiptPromo}:</span>
                    <span className="font-semibold text-[#5C735B] dark:text-[#9FC29D]">
                      {receipt.promoCode}
                    </span>
                  </div>
                )}
                <div className="flex justify-between gap-2 pt-2 mt-1 border-t border-[#D9C9B4] dark:border-[#3E3026] text-sm font-semibold text-[#2E1E14] dark:text-[#F9F5F0]">
                  <span>{t.cart.total}:</span>
                  <span className="tabular-nums">{formatVnd(receipt.total)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setStep('bag');
                  closeCart();
                }}
                className="mt-6 rounded-xl bg-[#4A3222] dark:bg-[#6E4B33] hover:bg-[#5C735B] dark:hover:bg-[#5C735B] text-[#F9F5F0] text-sm font-semibold px-6 py-3 transition-colors cursor-pointer"
              >
                {t.cart.continueExploring}
              </button>
            </div>
          ) : step === 'checkout' ? (
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-3.5">
              <p className="text-xs text-[#6E5544] dark:text-[#D1BFA9] leading-relaxed">
                {t.cart.checkoutNote}
              </p>

              {/* Full name */}
              <div>
                <label className="block text-xs font-semibold text-[#4A3222] dark:text-[#EFE4D6] mb-1">
                  {t.cart.fullName} *
                </label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder={t.cart.namePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#16110D] border border-[#D9C9B4] dark:border-[#4A3A2E] text-sm text-[#2E1E14] dark:text-[#F9F5F0] placeholder:text-[#A4907E] dark:placeholder:text-[#8E7A68] focus:border-[#5C735B] dark:focus:border-[#9FC29D] focus:outline-none"
                />
              </div>

              {/* Email + Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4A3222] dark:text-[#EFE4D6] mb-1">
                    {t.cart.email} *
                  </label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder={t.cart.emailPlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#16110D] border border-[#D9C9B4] dark:border-[#4A3A2E] text-sm text-[#2E1E14] dark:text-[#F9F5F0] placeholder:text-[#A4907E] dark:placeholder:text-[#8E7A68] focus:border-[#5C735B] dark:focus:border-[#9FC29D] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A3222] dark:text-[#EFE4D6] mb-1">
                    {t.cart.phone} *
                  </label>
                  <input
                    required
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder={t.cart.phonePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#16110D] border border-[#D9C9B4] dark:border-[#4A3A2E] text-sm text-[#2E1E14] dark:text-[#F9F5F0] placeholder:text-[#A4907E] dark:placeholder:text-[#8E7A68] focus:border-[#5C735B] dark:focus:border-[#9FC29D] focus:outline-none"
                  />
                </div>
              </div>

              {/* Street Address */}
              <div>
                <label className="block text-xs font-semibold text-[#4A3222] dark:text-[#EFE4D6] mb-1">
                  {t.cart.address} *
                </label>
                <input
                  required
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder={t.cart.addressPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#16110D] border border-[#D9C9B4] dark:border-[#4A3A2E] text-sm text-[#2E1E14] dark:text-[#F9F5F0] placeholder:text-[#A4907E] dark:placeholder:text-[#8E7A68] focus:border-[#5C735B] dark:focus:border-[#9FC29D] focus:outline-none"
                />
              </div>

              {/* Ward + City */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4A3222] dark:text-[#EFE4D6] mb-1">
                    {t.cart.ward} *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.ward}
                    onChange={(e) => setForm({ ...form, ward: e.target.value })}
                    placeholder={t.cart.wardPlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#16110D] border border-[#D9C9B4] dark:border-[#4A3A2E] text-sm text-[#2E1E14] dark:text-[#F9F5F0] placeholder:text-[#A4907E] dark:placeholder:text-[#8E7A68] focus:border-[#5C735B] dark:focus:border-[#9FC29D] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A3222] dark:text-[#EFE4D6] mb-1">
                    {t.cart.city} *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder={t.cart.cityPlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#16110D] border border-[#D9C9B4] dark:border-[#4A3A2E] text-sm text-[#2E1E14] dark:text-[#F9F5F0] placeholder:text-[#A4907E] dark:placeholder:text-[#8E7A68] focus:border-[#5C735B] dark:focus:border-[#9FC29D] focus:outline-none"
                  />
                </div>
              </div>

              {/* Promo / Discount Code */}
              <div className="pt-2 border-t border-[#E6D7C3] dark:border-[#3A2D23]">
                <label
                  htmlFor="promo-code-input"
                  className="block text-xs font-semibold text-[#4A3222] dark:text-[#EFE4D6] mb-1.5"
                >
                  {t.cart.promoLabel}
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#705A4A] dark:text-[#BCA68E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="promo-code-input"
                      type="text"
                      value={promoInput}
                      onChange={(e) => {
                        setPromoInput(e.target.value.toUpperCase());
                        setPromoError(null);
                      }}
                      placeholder={t.cart.promoPlaceholder}
                      className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#FFFFFF] dark:bg-[#16110D] border border-[#D9C9B4] dark:border-[#4A3A2E] text-xs font-medium uppercase tracking-wide text-[#2E1E14] dark:text-[#F9F5F0] placeholder:text-[#A4907E] dark:placeholder:text-[#8E7A68] placeholder:normal-case placeholder:tracking-normal focus:border-[#5C735B] dark:focus:border-[#9FC29D] focus:outline-none"
                    />
                  </div>
                  {appliedPromo ? (
                    <button
                      type="button"
                      onClick={handleRemovePromo}
                      className="rounded-lg border border-[#D9C9B4] dark:border-[#4A3A2E] bg-[#FFFFFF] dark:bg-[#261E18] hover:bg-[#E6D7C3]/50 dark:hover:bg-[#33271F] text-[#6E5544] dark:text-[#D1BFA9] text-xs font-semibold px-3 py-2 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {t.cart.promoRemove}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      className="rounded-lg bg-[#5C735B] hover:bg-[#475B46] text-[#F9F5F0] text-xs font-semibold px-3.5 py-2 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {t.cart.promoApply}
                    </button>
                  )}
                </div>

                {appliedPromoMessage && (
                  <p className="mt-1.5 text-[11px] font-semibold text-[#5C735B] dark:text-[#9FC29D]">
                    {appliedPromoMessage}
                  </p>
                )}
                {promoError && (
                  <p className="mt-1.5 text-[11px] font-medium text-[#8C3B2B] dark:text-[#F09A89]">
                    {promoError}
                  </p>
                )}
                {!appliedPromoMessage && !promoError && (
                  <p className="mt-1 text-[11px] text-[#705A4A] dark:text-[#BCA68E]">
                    {t.cart.promoHint}
                  </p>
                )}
              </div>

              {/* Inner-city free shipping note */}
              <div className="rounded-xl bg-[#5C735B]/10 dark:bg-[#5C735B]/20 border border-[#5C735B]/25 dark:border-[#8AB089]/30 px-3 py-2.5 flex items-center gap-2 text-xs font-medium text-[#3C4F3B] dark:text-[#BFD7BD]">
                <Truck className="w-4 h-4 text-[#5C735B] dark:text-[#9FC29D] shrink-0" />
                <span>{t.cart.innerCityFreeShipNote}</span>
              </div>
            </form>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4">
              <ShoppingBag className="w-11 h-11 text-[#CBB69D] mb-3" />
              <h3 className="text-2xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0]">
                {t.cart.emptyTitle}
              </h3>
              <p className="mt-1.5 text-sm text-[#6E5544] dark:text-[#D1BFA9] max-w-xs">
                {t.cart.emptyBody}
              </p>
              <a
                href="#customizer"
                onClick={closeCart}
                className="mt-5 rounded-xl bg-[#4A3222] dark:bg-[#6E4B33] hover:bg-[#5C735B] dark:hover:bg-[#5C735B] text-[#F9F5F0] text-sm font-semibold px-5 py-2.5 transition-colors"
              >
                {t.cart.emptyCta}
              </a>
            </div>
          ) : (
            <ul className="divide-y divide-[#E6D7C3] dark:divide-[#3A2D23]">
              {items.map((item) => {
                const stdProduct = PRODUCTS.find((p) => p.id === item.productId);
                const displayName =
                  item.isCustom && item.customMeta
                    ? t.cart.customName(t.customizer.sizeLabels[item.customMeta.sizeId])
                    : stdProduct
                      ? getProductTranslation(lang, stdProduct).name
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
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#F2EBE1] dark:bg-[#261E18] border border-[#D9C9B4] dark:border-[#3E3026] shrink-0">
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
                          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5C735B] dark:text-[#9FC29D]">
                            {displayCategory}
                          </p>
                          <h4 className="text-sm font-semibold text-[#2E1E14] dark:text-[#F9F5F0] leading-snug">
                            {displayName}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.cartItemId)}
                          aria-label={t.cart.removeAria(displayName)}
                          className="p-1 text-[#705A4A] dark:text-[#BCA68E] hover:text-[#8C3B2B] dark:hover:text-[#F09A89] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {item.isCustom && item.customMeta && (
                        <div className="mt-1.5 space-y-0.5 text-[11px] text-[#6E5544] dark:text-[#D1BFA9]">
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
                              {item.customMeta.logoPlacementLabel
                                ? ` · ${item.customMeta.logoPlacementLabel}`
                                : ''}
                            </p>
                          )}
                        </div>
                      )}

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-[#D9C9B4] dark:border-[#4A3A2E] bg-[#FFFFFF] dark:bg-[#16110D]">
                          <button
                            type="button"
                            aria-label={t.cart.decreaseQty}
                            onClick={() => updateQuantity(item.cartItemId, -1)}
                            className="px-2 py-1 text-[#4A3222] dark:text-[#EFE4D6] hover:bg-[#F2EBE1] dark:hover:bg-[#2A2019] rounded-l-lg cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold tabular-nums text-[#2E1E14] dark:text-[#F9F5F0]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={t.cart.increaseQty}
                            onClick={() => updateQuantity(item.cartItemId, 1)}
                            className="px-2 py-1 text-[#4A3222] dark:text-[#EFE4D6] hover:bg-[#F2EBE1] dark:hover:bg-[#2A2019] rounded-r-lg cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-[#2E1E14] dark:text-[#F9F5F0] tabular-nums">
                          {formatVnd(item.unitPrice * item.quantity)}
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
          <div className="px-5 py-4 border-t border-[#E6D7C3] dark:border-[#3A2D23] bg-[#F2EBE1] dark:bg-[#251D17] space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#6E5544] dark:text-[#D1BFA9]">
                <span>{t.cart.subtotal}</span>
                <span className="tabular-nums font-medium">{formatVnd(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#5C735B] dark:text-[#9FC29D] font-semibold">
                  <span>
                    {t.cart.discount} ({appliedPromo?.code})
                  </span>
                  <span className="tabular-nums">-{formatVnd(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6E5544] dark:text-[#D1BFA9]">
                <span>{t.cart.ecoShipping}</span>
                <span className="tabular-nums font-medium">
                  {shippingCost === 0 ? t.cart.free : formatVnd(shippingCost)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#2E1E14] dark:text-[#F9F5F0] pt-2 border-t border-[#D9C9B4] dark:border-[#4A3A2E]">
                <span>{t.cart.total}</span>
                <span className="tabular-nums">{formatVnd(orderTotal)}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full rounded-xl bg-[#4A3222] dark:bg-[#6E4B33] hover:bg-[#5C735B] dark:hover:bg-[#5C735B] text-[#F9F5F0] font-semibold text-sm py-3.5 transition-colors cursor-pointer"
              >
                {t.cart.proceedToCheckout}
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="rounded-xl border border-[#D9C9B4] dark:border-[#4A3A2E] bg-[#F9F5F0] dark:bg-[#231B15] text-[#4A3222] dark:text-[#EFE4D6] font-semibold text-sm px-4 py-3.5 hover:bg-[#E6D7C3] dark:hover:bg-[#33271F] transition-colors cursor-pointer"
                >
                  {t.cart.back}
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="flex-1 rounded-xl bg-[#5C735B] hover:bg-[#475B46] text-[#F9F5F0] font-semibold text-sm py-3.5 transition-colors cursor-pointer"
                >
                  {t.cart.confirmOrder(formatVnd(orderTotal))}
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
