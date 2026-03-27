import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getAnalytics } from 'firebase/analytics'

const firebaseConfig = {
  apiKey: 'AIzaSyB6toDnh3wlwTNWPY9dLr8Ao7B7nZx0Z3g',
  authDomain: 'allyouneedjournal-646ba.firebaseapp.com',
  projectId: 'allyouneedjournal-646ba',
  storageBucket: 'allyouneedjournal-646ba.firebasestorage.app',
  messagingSenderId: '318245307318',
  appId: '1:318245307318:web:b8c1c4c8fd127849397717',
  measurementId: 'G-SVDGRHM1M5',
}

const app = initializeApp(firebaseConfig)
const analytics = getAnalytics(app)

export const auth = getAuth(app)
export const db = getFirestore(app)
export const googleProvider = new GoogleAuthProvider()
