import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface DemoUser { name: string; email: string }
interface AuthState { user: DemoUser | null }

const authSlice = createSlice({
  name: "auth",
  initialState: { user: null } as AuthState,
  reducers: {
    signIn: (_state, action: PayloadAction<DemoUser>) => ({ user: action.payload }),
    signOut: () => ({ user: null }),
  },
});

export const { signIn, signOut } = authSlice.actions;
export default authSlice.reducer;
