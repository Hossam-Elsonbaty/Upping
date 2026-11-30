import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState: [] as string[],
  reducers: {
    hydrateWishlist: (_state, action: PayloadAction<string[]>) => action.payload,
    toggleWishlist: (state, action: PayloadAction<string>) =>
      state.includes(action.payload) ? state.filter((id) => id !== action.payload) : [...state, action.payload],
  },
});

export const { hydrateWishlist, toggleWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
