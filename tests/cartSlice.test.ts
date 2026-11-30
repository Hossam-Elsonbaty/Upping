import { describe, expect, it } from "vitest";
import cartReducer, { addItem, removeItem, setPromoCode, setQuantity, selectCartTotals } from "@/store/cartSlice";

const item = { productId:"1", slug:"lip", name:"Lip Tint", price:20, image:"lip.jpg", quantity:1, size:"3.5 ml" };

describe("cart reducer", () => {
  it("adds, limits, removes, and calculates a promo total", () => {
    let state = cartReducer(undefined, addItem(item));
    state = cartReducer(state, addItem(item));
    state = cartReducer(state, setQuantity({ productId:"1", quantity:9 }));
    expect(state.items[0].quantity).toBe(3);
    state = cartReducer(state, setPromoCode("UPPING10"));
    expect(selectCartTotals({ cart: state })).toEqual({ subtotal:60, discount:6, shipping:0, total:54 });
    state = cartReducer(state, removeItem("1"));
    expect(state.items).toHaveLength(0);
  });
});
