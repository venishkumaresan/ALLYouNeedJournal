import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { auth, googleProvider, db } from '../firebase'
import { clearGuestSession, startGuestSession } from '../lib/userStorageService'
import { setUser } from '../store/slices/authSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { doc, setDoc, increment, serverTimestamp } from 'firebase/firestore'

export function useAuth() {
  const dispatch = useAppDispatch()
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
    startGuestSession: async (name: string) => {
      const guestUser = startGuestSession(name)
      dispatch(setUser(guestUser))

      try {
        const usageDoc = doc(db, 'appStats', 'guestUsage')
        await setDoc(
          usageDoc,
          {
            count: increment(1),
            lastGuestAt: serverTimestamp(),
          },
          { merge: true },
        )
      } catch (writeError) {
        // fallback: log error but continue as guest
        console.error('Failed to update guest usage stats:', writeError)
      }
    },
    logout: async () => {
      if (user?.accountType === 'guest') {
        clearGuestSession()
        dispatch(setUser(null))
        return
      }

      await signOut(auth)
    },
  }
}
