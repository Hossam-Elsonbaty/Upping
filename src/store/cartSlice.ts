import { createSelector, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/i18n/config";

export interface CartItem { productId: string; variantId?: string; quantity: number; slug?: string; name?: string; price?: number; image?: string; size?: string; sizeId?: string }
export interface CartLineReference { productId: string; variantId?: string; sizeId?: string; size?: string }
interface CartState { items: CartItem[]; promoCode: string }
const initialState: CartState = { items: [], promoCode: "" };

function sameVariant(item: CartItem, reference: CartLineReference) {
  if (item.productId !== reference.productId) return false;
  if (item.variantId || reference.variantId) return item.variantId === reference.variantId;
  if (item.sizeId && reference.sizeId) return item.sizeId === reference.sizeId;
  return item.size === reference.size;
}

export const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    hydrateCart: (state, action: PayloadAction<CartItem[]>) => {
      const items = action.payload.map((item) => ({ ...item }));
      for (const pendingItem of state.items) {
        const hydratedItem = items.find((item) => sameVariant(item, pendingItem));
        if (hydratedItem) hydratedItem.quantity = Math.min(3, hydratedItem.quantity + pendingItem.quantity);
        else items.push(pendingItem);
      }
      return { items, promoCode: state.promoCode };
    },
    addItem: (state, action: PayloadAction<CartItem>) => {
      const existing = state.items.find((item) => sameVariant(item, action.payload));
      if (existing) existing.quantity = Math.min(3, existing.quantity + action.payload.quantity);
      else state.items.push({ ...action.payload, quantity: Math.min(3, action.payload.quantity) });
    },
    removeItem: (state, action: PayloadAction<CartLineReference>) => {
      state.items = state.items.filter((item) => !sameVariant(item, action.payload));
    },
    setQuantity: (state, action: PayloadAction<CartLineReference & { quantity: number }>) => {
      const item = state.items.find((entry) => sameVariant(entry, action.payload));
      if (item) item.quantity = Math.min(3, Math.max(1, action.payload.quantity));
    },
    clearCart: () => initialState,
    setPromoCode: (state, action: PayloadAction<string>) => { state.promoCode = action.payload.toUpperCase(); },
  },
});

export const { hydrateCart, addItem, removeItem, setQuantity, setPromoCode, clearCart } = cartSlice.actions;
export const selectCart = (state: { cart: CartState }) => state.cart;
export const selectCartCount = createSelector(selectCart, (cart) => cart.items.reduce((sum, item) => sum + item.quantity, 0));
export const selectCartTotals = createSelector(selectCart, (cart) => {
  const subtotal = cart.items.reduce((sum, item) => sum + (item.price ?? 0) * item.quantity, 0);
  const discount = cart.promoCode === "UPPING10" ? subtotal * 0.1 : 0;
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
});

export default cartSlice.reducer;
