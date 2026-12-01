import { describe, expect, it } from "vitest";
import toastReducer, { addToast, removeToast } from "@/store/toastSlice";

describe("toast queue", () => {
  it("keeps at most three active notifications and removes by id", () => {
    let state = toastReducer(undefined, addToast({ id: "1", kind: "bag-added" }));
    state = toastReducer(state, addToast({ id: "2", kind: "wishlist-added" }));
    state = toastReducer(state, addToast({ id: "3", kind: "wishlist-removed" }));
    state = toastReducer(state, addToast({ id: "4", kind: "bag-added" }));

    expect(state.map((toast) => toast.id)).toEqual(["2", "3", "4"]);
    expect(toastReducer(state, removeToast("3")).map((toast) => toast.id)).toEqual(["2", "4"]);
  });
});
