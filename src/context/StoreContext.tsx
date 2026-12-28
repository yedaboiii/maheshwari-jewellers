import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch, getToken, setToken } from '../lib/api';
import { calculateClientBreakdown } from '../lib/pricing';
import type {
  CartItem,
  MakingRule,
  MetalRate,
  Product,
  StorefrontPayload,
  User,
} from '../types';

interface ToastMessage {
  id: string;
  text: string;
  tone?: 'gold' | 'error' | 'maroon';
}

interface AppointmentModalState {
  open: boolean;
  productSlug?: string;
  inquiryType?: 'video_call' | 'showroom' | 'bridal' | 'custom';
}

interface StoreContextValue {
  storefront: StorefrontPayload | null;
  loading: boolean;
  error: string | null;
  refreshStorefront: () => Promise<void>;
  rates: Record<string, MetalRate>;
  makingRules: MakingRule[];
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  addToCart: (product: Product, opts?: { purity?: string; metalTone?: string; size?: string; qty?: number; openDrawer?: boolean }) => void;
  removeFromCart: (key: string) => void;
  updateQty: (key: string, qty: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotals: { metal: number; stone: number; making: number; subtotal: number; gst: number; total: number };
  user: User | null;
  authReady: boolean;
  loginWithToken: (token: string, user: User) => void;
  logout: () => void;
  wishlistIds: string[];
  toggleWishlist: (product: Product) => Promise<void>;
  appointment: AppointmentModalState;
  openAppointment: (opts?: { productSlug?: string; inquiryType?: 'video_call' | 'showroom' | 'bridal' | 'custom' }) => void;
  closeAppointment: () => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (p: Product | null) => void;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  toast: (text: string, tone?: 'gold' | 'error' | 'maroon') => void;
  toasts: ToastMessage[];
}

const StoreContext = createContext<StoreContextValue | null>(null);
const CART_KEY = 'maheshwari_bag_v1';
const WISH_KEY = 'maheshwari_wish_v1';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [storefront, setStorefront] = useState<StorefrontPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(WISH_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const [appointment, setAppointment] = useState<AppointmentModalState>({ open: false });
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const toast = useCallback((text: string, tone: 'gold' | 'error' | 'maroon' = 'gold') => {
    const id = `${Date.now()}_${Math.random()}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const refreshStorefront = useCallback(async () => {
    try {
      setError(null);
      const data = await apiFetch<StorefrontPayload>('/api/storefront');
      setStorefront(data);
    } catch (err: any) {
      setError(err.message || 'Unable to load storefront catalog');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStorefront();
  }, [refreshStorefront]);

  // Restore auth session
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setAuthReady(true);
      return;
    }
    apiFetch<{ user: User }>('/api/auth/me')
      .then((res) => {
        setUser(res.user);
        return apiFetch<{ items: Product[] }>('/api/wishlist');
      })
      .then((w) => setWishlistIds(w.items.map((p) => p.id)))
      .catch(() => {
        setToken(null);
        setUser(null);
      })
      .finally(() => setAuthReady(true));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISH_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds]);

  const rates = storefront?.rates || {};
  const makingRules = storefront?.makingRules || [];

  const addToCart = useCallback(
    (
      product: Product,
      opts?: { purity?: string; metalTone?: string; size?: string; qty?: number; openDrawer?: boolean }
    ) => {
      const purity = opts?.purity || product.defaultPurity;
      const metalTone = opts?.metalTone || product.metalTones[0] || 'Yellow';
      const size = opts?.size || product.sizes[0] || 'Standard';
      const qty = opts?.qty || 1;
      const key = `${product.id}|${purity}|${metalTone}|${size}`;
      const breakdown =
        Object.keys(rates).length > 0
          ? calculateClientBreakdown(product, purity, metalTone, size, rates, makingRules)
          : product.priceBreakdown;

      setCart((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key ? { ...i, quantity: i.quantity + qty, breakdown } : i
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            slug: product.slug,
            sku: product.sku,
            name: product.name,
            image: product.images[0] || '/images/hero-velvet.jpg',
            purity,
            metalTone,
            size,
            huidCode: product.huidCode,
            quantity: qty,
            breakdown,
          },
        ];
      });
      toast(`Added "${product.name}" to your bag`);
      if (opts?.openDrawer !== false) setCartOpen(true);
    },
    [rates, makingRules, toast]
  );

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const updateQty = useCallback((key: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setCart((prev) => prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(10, qty) } : i)));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartTotals = cart.reduce(
    (acc, item) => {
      acc.metal += item.breakdown.metalValue * item.quantity;
      acc.stone += item.breakdown.stoneValue * item.quantity;
      acc.making += item.breakdown.makingCharges * item.quantity;
      acc.subtotal += item.breakdown.subTotal * item.quantity;
      acc.gst += item.breakdown.gst * item.quantity;
      acc.total += item.breakdown.total * item.quantity;
      return acc;
    },
    { metal: 0, stone: 0, making: 0, subtotal: 0, gst: 0, total: 0 }
  );

  const loginWithToken = useCallback(
    (token: string, u: User) => {
      setToken(token);
      setUser(u);
      toast(`Welcome, ${u.name.split(' ')[0]}`);
      apiFetch<{ items: Product[] }>('/api/wishlist')
        .then((w) => setWishlistIds(w.items.map((p) => p.id)))
        .catch(() => {});
    },
    [toast]
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    toast('Signed out securely', 'maroon');
  }, [toast]);

  const toggleWishlist = useCallback(
    async (product: Product) => {
      const exists = wishlistIds.includes(product.id);
      if (user) {
        try {
          const res = await apiFetch<{ saved: boolean }>('/api/wishlist/toggle', {
            method: 'POST',
            body: JSON.stringify({ productId: product.id }),
          });
          setWishlistIds((prev) =>
            res.saved ? Array.from(new Set([...prev, product.id])) : prev.filter((id) => id !== product.id)
          );
          toast(res.saved ? 'Saved to your Wishlist' : 'Removed from Wishlist');
          return;
        } catch (err: any) {
          toast(err.message || 'Could not update wishlist', 'error');
          return;
        }
      }
      setWishlistIds((prev) =>
        exists ? prev.filter((id) => id !== product.id) : [...prev, product.id]
      );
      toast(!exists ? 'Saved to your Wishlist' : 'Removed from Wishlist');
    },
    [user, wishlistIds, toast]
  );

  return (
    <StoreContext.Provider
      value={{
        storefront,
        loading,
        error,
        refreshStorefront,
        rates,
        makingRules,
        cart,
        cartOpen,
        setCartOpen,
        addToCart,
        removeFromCart,
        updateQty,
        clearCart,
        cartCount,
        cartTotals,
        user,
        authReady,
        loginWithToken,
        logout,
        wishlistIds,
        toggleWishlist,
        appointment,
        openAppointment: (opts) => setAppointment({ open: true, ...opts }),
        closeAppointment: () => setAppointment({ open: false }),
        quickViewProduct,
        setQuickViewProduct,
        searchOpen,
        setSearchOpen,
        toast,
        toasts,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
