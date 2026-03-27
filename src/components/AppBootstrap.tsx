import { useEffect } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore'
import { auth, db } from '../firebase'
import {
  getGuestChecklistCollections,
  getGuestChecklistItems,
  getGuestJournals,
  getGuestModels,
  getGuestSessionUser,
  getGuestTrades,
} from '../lib/userStorageService'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { setUser } from '../store/slices/authSlice'
import {
  setChecklistCollections,
  setChecklistItems,
  setChecklistLoading,
} from '../store/slices/checklistSlice'
import { setJournals, setJournalsLoading } from '../store/slices/journalsSlice'
import { setModels, setModelsLoading } from '../store/slices/modelsSlice'
import { setTrades, setTradesLoading } from '../store/slices/tradesSlice'
import type {
  AppUser,
  ChecklistCollection,
  ChecklistItem,
  JournalCollection,
  TradeJournalEntry,
  TradeModel,
} from '../types'

function mapUser(): AppUser | null {
  const currentUser = auth.currentUser

  if (!currentUser) {
    return null
  }

  return {
    uid: currentUser.uid,
    email: currentUser.email,
    displayName: currentUser.displayName,
    photoURL: currentUser.photoURL,
    accountType: 'pro',
  }
}

function normalizeTradeTags(value: unknown): string[] {
  if (Array.isArray(value)) {
    return Array.from(
      new Set(
        value
          .map((tag) => (typeof tag === 'string' ? tag.trim() : ''))
          .filter(Boolean),
      ),
    )
  }

  if (typeof value === 'string') {
    return Array.from(
      new Set(
        value
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean),
      ),
    )
  }

  return []
}

function normalizeChecklistItem(data: Record<string, unknown>, id: string, order: number): ChecklistItem {
  return {
    id,
    title: typeof data.title === 'string' ? data.title : '',
    checklistCollectionId:
      typeof data.checklistCollectionId === 'string' ? data.checklistCollectionId : undefined,
    completed: Boolean(data.completed),
    kind: data.kind === 'section' ? 'section' : 'item',
    sectionId: typeof data.sectionId === 'string' ? data.sectionId : undefined,
    order: typeof data.order === 'number' ? data.order : order,
    createdAt: typeof data.createdAt === 'string' ? data.createdAt : undefined,
  }
}

export function AppBootstrap() {
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.auth.user)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, () => {
      const firebaseUser = mapUser()

      if (firebaseUser) {
        dispatch(setUser(firebaseUser))
        return
      }

      const guestUser = getGuestSessionUser()
      dispatch(setUser(guestUser))
    })

    return unsubscribe
  }, [dispatch])

  useEffect(() => {
    if (!user) {
      dispatch(setJournals([]))
      dispatch(setModels([]))
      dispatch(setTrades([]))
      dispatch(setChecklistCollections([]))
      dispatch(setChecklistItems([]))
      dispatch(setJournalsLoading(false))
      dispatch(setModelsLoading(false))
      dispatch(setTradesLoading(false))
      dispatch(setChecklistLoading(false))
      return
    }

    if (user.accountType === 'guest') {
      dispatch(setJournals(getGuestJournals()))
      dispatch(setModels(getGuestModels()))
      dispatch(setTrades(getGuestTrades()))
      dispatch(setChecklistCollections(getGuestChecklistCollections()))
      dispatch(setChecklistItems(getGuestChecklistItems()))
      dispatch(setJournalsLoading(false))
      dispatch(setModelsLoading(false))
      dispatch(setTradesLoading(false))
      dispatch(setChecklistLoading(false))
      return
    }

    const userId = user.uid

    dispatch(setJournalsLoading(true))
    dispatch(setModelsLoading(true))
    dispatch(setTradesLoading(true))
    dispatch(setChecklistLoading(true))

    const journalsQuery = query(
      collection(db, 'users', userId, 'journals'),
      orderBy('createdAt', 'desc'),
    )
    const tradesQuery = query(
      collection(db, 'users', userId, 'trades'),
      orderBy('createdAt', 'desc'),
    )
    const modelsQuery = query(
      collection(db, 'users', userId, 'models'),
      orderBy('createdAt', 'desc'),
    )
    const checklistQuery = query(
      collection(db, 'users', userId, 'checklists'),
      orderBy('createdAt', 'asc'),
    )
    const checklistCollectionsQuery = query(
      collection(db, 'users', userId, 'checklistCollections'),
      orderBy('createdAt', 'desc'),
    )

    const unsubscribeJournals = onSnapshot(journalsQuery, (snapshot) => {
      dispatch(
        setJournals(
          snapshot.docs.map(
            (snapshotDoc) =>
              ({
                id: snapshotDoc.id,
                ...snapshotDoc.data(),
              }) as JournalCollection,
          ),
        ),
      )
    })

    const unsubscribeTrades = onSnapshot(tradesQuery, (snapshot) => {
      dispatch(
        setTrades(
          snapshot.docs.map(
            (snapshotDoc) =>
              ({
                id: snapshotDoc.id,
                ...snapshotDoc.data(),
                tag: normalizeTradeTags(snapshotDoc.data().tag),
              }) as TradeJournalEntry,
          ),
        ),
      )
    })

    const unsubscribeModels = onSnapshot(modelsQuery, (snapshot) => {
      dispatch(
        setModels(
          snapshot.docs.map(
            (snapshotDoc) =>
              ({
                id: snapshotDoc.id,
                ...snapshotDoc.data(),
              }) as TradeModel,
          ),
        ),
      )
    })

    const unsubscribeChecklist = onSnapshot(checklistQuery, (snapshot) => {
      dispatch(
        setChecklistItems(
          snapshot.docs.map((snapshotDoc, index) =>
            normalizeChecklistItem(
              snapshotDoc.data() as Record<string, unknown>,
              snapshotDoc.id,
              index,
            ),
          ),
        ),
      )
    })

    const unsubscribeChecklistCollections = onSnapshot(
      checklistCollectionsQuery,
      (snapshot) => {
        dispatch(
          setChecklistCollections(
            snapshot.docs.map(
              (snapshotDoc) =>
                ({
                  id: snapshotDoc.id,
                  ...snapshotDoc.data(),
                }) as ChecklistCollection,
            ),
          ),
        )
      },
    )

    return () => {
      unsubscribeJournals()
      unsubscribeTrades()
      unsubscribeModels()
      unsubscribeChecklist()
      unsubscribeChecklistCollections()
    }
  }, [dispatch, user])

  return null
}
