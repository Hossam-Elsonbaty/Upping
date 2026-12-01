import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./cartSlice";
import wishlistReducer from "./wishlistSlice";
import authReducer from "./authSlice";
import toastReducer from "./toastSlice";

export const makeStore = () =>
  configureStore({
    reducer: { cart: cartReducer, wishlist: wishlistReducer, auth: authReducer, toasts: toastReducer },
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
