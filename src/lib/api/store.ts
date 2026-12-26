import { queryString, storeRequest, type StoreSchema } from "./client";

const challengeHeaders = (token?: string) => token ? { "X-Turnstile-Token": token } : undefined;

export const getSession = () => storeRequest<StoreSchema<"CustomerView">>("/auth/me");
export const register = (body: StoreSchema<"RegisterInput">, token?: string) =>
  storeRequest<StoreSchema<"CustomerView">>("/auth/register", { method: "POST", body, headers: challengeHeaders(token) });
export const activateCustomer = (body: StoreSchema<"RegisterInput">, token?: string) =>
  storeRequest<StoreSchema<"CustomerView">>("/auth/activate", { method: "POST", body, headers: challengeHeaders(token) });
export const login = (body: StoreSchema<"LoginInput">, token?: string) =>
  storeRequest<StoreSchema<"CustomerView">>("/auth/login", { method: "POST", body, headers: challengeHeaders(token) });
export const forgotPassword = (body: StoreSchema<"ForgotInput">, token?: string) =>
  storeRequest<void>("/auth/forgot-password", { method: "POST", body, headers: challengeHeaders(token) });
export const resetPassword = (body: StoreSchema<"ResetInput">) =>
  storeRequest<void>("/auth/reset-password", { method: "POST", body });
export const requestEmailCode = (body: StoreSchema<"ForgotInput">) =>
  storeRequest<void>("/auth/request-email-code", { method: "POST", body });
export const verifyEmail = (body: StoreSchema<"VerifyEmailInput">) =>
  storeRequest<StoreSchema<"CustomerView">>("/auth/verify-email", { method: "POST", body });
export const logout = () => storeRequest<void>("/auth/logout", { method: "POST" });
export const updateProfile = (body: StoreSchema<"ProfilePatch">) =>
  storeRequest<StoreSchema<"CustomerView">>("/me", { method: "PATCH", body });
export const getAddresses = () => storeRequest<StoreSchema<"AddressView">[]>("/me/addresses");
export const saveAddress = (body: StoreSchema<"AddressInput">, id?: string) =>
  storeRequest<StoreSchema<"AddressView">>(id ? `/me/addresses/${encodeURIComponent(id)}` : "/me/addresses", {
    method: id ? "PATCH" : "POST", body,
  });
export const deleteAddress = (id: string) =>
  storeRequest<void>(`/me/addresses/${encodeURIComponent(id)}`, { method: "DELETE" });
export const getWishlist = () => storeRequest<StoreSchema<"WishlistView">>("/me/wishlist");
export const mergeWishlist = (body: StoreSchema<"WishlistInput">) =>
  storeRequest<StoreSchema<"WishlistView">>("/me/wishlist", { method: "PUT", body });
export const setWishlistItem = (id: string, saved: boolean) =>
  storeRequest<void>(`/me/wishlist/${encodeURIComponent(id)}`, { method: saved ? "POST" : "DELETE" });
export const getOrders = (page = 1) =>
  storeRequest<StoreSchema<"PagedOfOrderSummary">>(`/me/orders${queryString({ page })}`);
export const getOrder = (number: string) =>
  storeRequest<StoreSchema<"OrderView">>(`/me/orders/${encodeURIComponent(number)}`);
export const trackOrder = (orderNumber: string, phone: string) =>
  storeRequest<StoreSchema<"GuestTracking">>(`/orders/track${queryString({ orderNumber, phone })}`);
export const getQuote = (body: StoreSchema<"QuoteInput">, signal?: AbortSignal) =>
  storeRequest<StoreSchema<"CheckoutQuote">>("/checkout/quote", { method: "POST", body, signal });
export const placeOrder = (body: StoreSchema<"PlaceOrderInput">, key: string, token?: string) =>
  storeRequest<StoreSchema<"OrderView">>("/orders", { method: "POST", body, headers: { ...challengeHeaders(token), "Idempotency-Key": key } });
export const subscribe = (body: StoreSchema<"SubscribeInput">, token?: string) =>
  storeRequest<void>("/newsletter", { method: "POST", body, headers: challengeHeaders(token) });
export const submitReview = (slug: string, body: StoreSchema<"CustomerReviewInput">) =>
  storeRequest<StoreSchema<"PendingReview">>(`/products/${encodeURIComponent(slug)}/reviews`, { method: "POST", body });
export const markHelpful = (id: string) =>
  storeRequest<StoreSchema<"HelpfulView">>(`/reviews/${encodeURIComponent(id)}/helpful`, { method: "POST" });
