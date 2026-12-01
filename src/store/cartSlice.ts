import { createSelector, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/i18n/config";

export interface CartItem { productId: string; slug: string; name: string; price: number; image: string; quantity: number; size: string }
interface CartState { items: CartItem[]; promoCode: string }
const initialState: CartState = { items: [], promoCode: "" };

export const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    hydrateCart: (_state, action: PayloadAction<CartItem[]>) => ({ items: action.payload, promoCode: "" }),
    addItem: (state, action: PayloadAction<CartItem>) => {
      const existing = state.items.find((item) => item.productId === action.payload.productId && item.size === action.payload.size);
      if (existing) existing.quantity = Math.min(3, existing.quantity + action.payload.quantity);
      else state.items.push({ ...action.payload, quantity: Math.min(3, action.payload.quantity) });
    },
    removeItem: (state, action: PayloadAction<string>) => { state.items = state.items.filter((item) => item.productId !== action.payload); },
    setQuantity: (state, action: PayloadAction<{ productId: string; quantity: number }>) => {
      const item = state.items.find((entry) => entry.productId === action.payload.productId);
      if (item) item.quantity = Math.min(3, Math.max(1, action.payload.quantity));
    },
    setPromoCode: (state, action: PayloadAction<string>) => { state.promoCode = action.payload.toUpperCase(); },
  },
});

export const { hydrateCart, addItem, removeItem, setQuantity, setPromoCode } = cartSlice.actions;
export const selectCart = (state: { cart: CartState }) => state.cart;
export const selectCartCount = createSelector(selectCart, (cart) => cart.items.reduce((sum, item) => sum + item.quantity, 0));
export const selectCartTotals = createSelector(selectCart, (cart) => {
  const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = cart.promoCode === "UPPING10" ? subtotal * 0.1 : 0;
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
});

export default cartSlice.reducer;
