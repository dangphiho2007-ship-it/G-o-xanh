import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { CartItem, CustomBowlMeta, Product } from '../types';
import { PRODUCT_TRANSLATIONS_VI, useLanguage } from './LanguageContext';

const STORAGE_KEY = 'coconut_craft_studio_cart_v1';

export type DrawerStep = 'bag' | 'checkout' | 'confirmed';

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  drawerStep: DrawerStep;
  totalItems: number;
  subtotal: number;
  toastMessage: string | null;
  openCart: () => void;
  openCheckout: () => void;
  setDrawerStep: (step: DrawerStep) => void;
  closeCart: () => void;
  addStandardProduct: (product: Product, quantity?: number) => void;
  buyStandardProductNow: (product: Product, quantity?: number) => void;
  addCustomBowl: (params: {
    unitPrice: number;
    thumbnail: string;
    customMeta: CustomBowlMeta;
    goToCheckout?: boolean;
  }) => void;
  updateQuantity: (cartItemId: string, delta: number) => void;
  removeItem: (cartItemId: string) => void;
  clearCart: () => void;
  dismissToast: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { lang, t } = useLanguage();
  const [items, setItems] = useState<CartItem[]>(() =>
    typeof window === 'undefined' ? [] : loadInitialCart()
  );
  const [isOpen, setIsOpen] = useState(false);
  const [drawerStep, setDrawerStep] = useState<DrawerStep>('bag');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => setToastMessage(msg);

  const openCart = () => {
    setDrawerStep('bag');
    setIsOpen(true);
  };

  const openCheckout = () => {
    setDrawerStep('checkout');
    setIsOpen(true);
  };

  const closeCart = () => setIsOpen(false);

  const upsertStandardItem = (product: Product, quantity: number) => {
    setItems((prev) => {
      const existing = prev.find((it) => !it.isCustom && it.productId === product.id);
      if (existing) {
        return prev.map((it) =>
          it.cartItemId === existing.cartItemId
            ? { ...it, quantity: it.quantity + quantity }
            : it
        );
      }
      return [
        ...prev,
        {
          cartItemId: `std-${product.id}`,
          productId: product.id,
          name: product.name,
          category: product.category,
          unitPrice: product.price,
          quantity,
          thumbnail: product.image,
          isCustom: false,
        },
      ];
    });
  };

  const addStandardProduct = (product: Product, quantity = 1) => {
    upsertStandardItem(product, quantity);
    const displayName =
      lang === 'vi' ? PRODUCT_TRANSLATIONS_VI[product.id]?.name || product.name : product.name;
    showToast(t.toast.addedStandard(displayName));
  };

  const buyStandardProductNow = (product: Product, quantity = 1) => {
    upsertStandardItem(product, quantity);
    setDrawerStep('checkout');
    setIsOpen(true);
  };

  const addCustomBowl = ({
    unitPrice,
    thumbnail,
    customMeta,
    goToCheckout = false,
  }: {
    unitPrice: number;
    thumbnail: string;
    customMeta: CustomBowlMeta;
    goToCheckout?: boolean;
  }) => {
    const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setItems((prev) => [
      {
        cartItemId: id,
        productId: 'custom-coconut-bowl',
        name: t.cart.customName(t.customizer.sizeLabels[customMeta.sizeId]),
        category: t.cart.customCategoryLabel,
        unitPrice,
        quantity: 1,
        thumbnail,
        isCustom: true,
        customMeta,
      },
      ...prev,
    ]);
    setDrawerStep(goToCheckout ? 'checkout' : 'bag');
    setIsOpen(true);
    showToast(t.toast.addedCustom(t.customizer.sizeLabels[customMeta.sizeId]));
  };

  const updateQuantity = (cartItemId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((it) =>
          it.cartItemId === cartItemId
            ? { ...it, quantity: Math.max(0, it.quantity + delta) }
            : it
        )
        .filter((it) => it.quantity > 0)
    );
  };

  const removeItem = (cartItemId: string) => {
    setItems((prev) => prev.filter((it) => it.cartItemId !== cartItemId));
  };

  const clearCart = () => setItems([]);
  const dismissToast = () => setToastMessage(null);

  const totalItems = items.reduce((sum, it) => sum + it.quantity, 0);
  const subtotal = items.reduce((sum, it) => sum + it.unitPrice * it.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        drawerStep,
        totalItems,
        subtotal,
        toastMessage,
        openCart,
        openCheckout,
        setDrawerStep,
        closeCart,
        addStandardProduct,
        buyStandardProductNow,
        addCustomBowl,
        updateQuantity,
        removeItem,
        clearCart,
        dismissToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
