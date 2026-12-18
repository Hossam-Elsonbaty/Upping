import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface DemoUser { name: string; email: string; id?: string; phone?: string; emailVerified?: boolean }
interface AuthState { user: DemoUser | null; hydrated: boolean }

const authSlice = createSlice({
  name: "auth",
  initialState: { user: null, hydrated: false } as AuthState,
  reducers: {
    hydrateAuth: (_state, action: PayloadAction<DemoUser | null>) => ({ user: action.payload, hydrated: true }),
    signIn: (_state, action: PayloadAction<DemoUser>) => ({ user: action.payload, hydrated: true }),
    signOut: () => ({ user: null, hydrated: true }),
  },
});

export const { hydrateAuth, signIn, signOut } = authSlice.actions;
export default authSlice.reducer;
