import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { AppUser } from '../../types'

interface AuthState {
  isLoading: boolean
  user: AppUser | null
}

const initialState: AuthState = {
  isLoading: true,
  user: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload
    },
    setUser(state, action: PayloadAction<AppUser | null>) {
      state.user = action.payload
      state.isLoading = false
    },
  },
})

export const { setAuthLoading, setUser } = authSlice.actions
export default authSlice.reducer
