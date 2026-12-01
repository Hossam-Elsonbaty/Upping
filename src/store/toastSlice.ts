import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type ToastKind = "bag-added" | "wishlist-added" | "wishlist-removed";
export interface ToastMessage { id: string; kind: ToastKind }

const toastSlice = createSlice({
  name: "toasts",
  initialState: [] as ToastMessage[],
  reducers: {
    addToast: (state, action: PayloadAction<ToastMessage>) => {
      state.push(action.payload);
      if (state.length > 3) state.splice(0, state.length - 3);
    },
    removeToast: (state, action: PayloadAction<string>) => state.filter((toast) => toast.id !== action.payload),
  },
});

export const { addToast, removeToast } = toastSlice.actions;
export default toastSlice.reducer;
