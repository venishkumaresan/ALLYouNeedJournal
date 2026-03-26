import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { auth, googleProvider } from '../firebase'
import { useAppSelector } from '../store/hooks'

export function useAuth() {
  const user = useAppSelector((state) => state.auth.user)
  const isLoading = useAppSelector((state) => state.auth.isLoading)

  return {
    user,
    isLoading,
    loginWithGoogle: async () => {
      await signInWithPopup(auth, googleProvider)
    },
    loginWithEmail: async (email: string, password: string) => {
      await signInWithEmailAndPassword(auth, email, password)
    },
    registerWithEmail: async (name: string, email: string, password: string) => {
      const credentials = await createUserWithEmailAndPassword(auth, email, password)

      if (name.trim()) {
        await updateProfile(credentials.user, { displayName: name.trim() })
      }
    },
    resetPassword: async (email: string) => {
      await sendPasswordResetEmail(auth, email)
    },
    logout: async () => {
      await signOut(auth)
    },
  }
}
