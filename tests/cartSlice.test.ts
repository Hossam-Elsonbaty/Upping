import { describe, expect, it } from "vitest";
import cartReducer, { addItem, removeItem, setPromoCode, setQuantity, selectCartCount, selectCartTotals } from "@/store/cartSlice";

const item = { productId:"1", slug:"lip", name:"Lip Tint", price:20, image:"lip.jpg", quantity:1, size:"3.5 ml" };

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
    expect(selectCartTotals({ cart: state })).toEqual({ subtotal:60, discount:0, shipping:0, total:60 });
    state = cartReducer(state, setPromoCode("upping10"));
    expect(selectCartTotals({ cart: state })).toEqual({ subtotal:60, discount:6, shipping:0, total:54 });
  });

  it("does not apply an invalid promo code and adds shipping below threshold", () => {
    let state = cartReducer(undefined, addItem(item));
    state = cartReducer(state, setPromoCode("NOT-A-CODE"));
    expect(state.promoCode).toBe("NOT-A-CODE");
    expect(selectCartTotals({ cart: state })).toEqual({ subtotal:20, discount:0, shipping:5, total:25 });
  });
});
