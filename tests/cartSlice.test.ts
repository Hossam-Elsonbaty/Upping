import { describe, expect, it } from "vitest";
import cartReducer, { addItem, removeItem, setPromoCode, setQuantity, selectCartCount, selectCartTotals } from "@/store/cartSlice";

const item = { productId:"1", slug:"lip", name:"Lip Tint", price:600, image:"lip.jpg", quantity:1, size:"3.5 ml" };

describe("cart reducer and selectors", () => {
  it("adds, caps quantities at three, and removes items", () => {
    let state = cartReducer(undefined, addItem(item));
    state = cartReducer(state, setQuantity({ productId:"1", quantity:3 }));
    state = cartReducer(state, addItem({ ...item, quantity:3 }));
    expect(state.items[0].quantity).toBe(3);
    expect(selectCartCount({ cart: state })).toBe(3);
    state = cartReducer(state, removeItem("1"));
    expect(state.items).toHaveLength(0);
    expect(selectCartCount({ cart: state })).toBe(0);
  });

  it("calculates UPPING10 discount and free shipping threshold", () => {
    let state = cartReducer(undefined, addItem({ ...item, quantity:3 }));
    expect(selectCartTotals({ cart: state })).toEqual({ subtotal:1800, discount:0, shipping:0, total:1800 });
    state = cartReducer(state, setPromoCode("upping10"));
    expect(selectCartTotals({ cart: state })).toEqual({ subtotal:1800, discount:180, shipping:0, total:1620 });
  });

  it("unlocks free shipping at the configured EGP threshold", () => {
    const state = cartReducer(undefined, addItem({ ...item, price:300, quantity:2 }));
    expect(selectCartTotals({ cart: state })).toEqual({ subtotal:600, discount:0, shipping:0, total:600 });
  });

  it("does not apply an invalid promo code and adds shipping below threshold", () => {
    let state = cartReducer(undefined, addItem({ ...item, price:500 }));
    state = cartReducer(state, setPromoCode("NOT-A-CODE"));
    expect(state.promoCode).toBe("NOT-A-CODE");
    expect(selectCartTotals({ cart: state })).toEqual({ subtotal:500, discount:0, shipping:20, total:520 });
  });
});
