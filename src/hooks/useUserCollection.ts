import { useEffect, useState } from 'react'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from '../contexts/AuthContext'

type StoredDocument = {
  id: string
}

export function useUserCollection<T extends StoredDocument>(collectionName: string) {
  const { user } = useAuth()
  const [items, setItems] = useState<T[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setItems([])
      setIsLoading(false)
      return
    }

    const collectionRef = collection(db, 'users', user.uid, collectionName)
    const collectionQuery = query(collectionRef, orderBy('createdAt', 'desc'))

    const unsubscribe = onSnapshot(collectionQuery, (snapshot) => {
      setItems(
        snapshot.docs.map(
          (snapshotDoc) =>
            ({
              id: snapshotDoc.id,
              ...snapshotDoc.data(),
            }) as T,
        ),
      )
      setIsLoading(false)
    })

    return unsubscribe
  }, [collectionName, user])

  const addItem = async (value: Omit<T, 'id'>) => {
    if (!user) {
      throw new Error('User must be logged in')
    }

    const collectionRef = collection(db, 'users', user.uid, collectionName)
    await addDoc(collectionRef, {
      ...value,
      createdAt: serverTimestamp(),
    })
  }

  const updateItem = async (id: string, value: Partial<T>) => {
    if (!user) {
      throw new Error('User must be logged in')
    }

    const docRef = doc(db, 'users', user.uid, collectionName, id)
    await updateDoc(docRef as never, value as never)
  }

  const deleteItem = async (id: string) => {
    if (!user) {
      throw new Error('User must be logged in')
    }

    const docRef = doc(db, 'users', user.uid, collectionName, id)
    await deleteDoc(docRef)
  }

  return { items, isLoading, addItem, updateItem, deleteItem }
}
