import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { CssBaseline, ThemeProvider } from '@mui/material'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  RadialLinearScale,
  Tooltip,
} from 'chart.js'
import { useAppFeedback } from './contexts/AppFeedbackContext'
import { AppBootstrap } from './components/AppBootstrap'
import { GlobalFeedback } from './components/GlobalFeedback'
import { ProtectedRoute } from './components/ProtectedRoute'
import { useAppDispatch, useAppSelector } from './store/hooks'
import { AppLayout } from './layouts/AppLayout'
import { MarketingLayout } from './layouts/MarketingLayout'
import { AuthPage } from './pages/AuthPage'
import { AdminPage } from './pages/AdminPage'
import { DemoPage } from './pages/DemoPage'
import { TutorialPage } from './pages/TutorialPage'
import { OverviewPage } from './pages/OverviewPage'
import { JournalCollectionsPage } from './pages/JournalCollectionsPage'
import { JournalPage } from './pages/JournalPage'
import { DashboardPage } from './pages/DashboardPage'
import { ChecklistPage } from './pages/ChecklistPage'
import { ChecklistCollectionsPage } from './pages/ChecklistCollectionsPage'
import { ContactPage } from './pages/ContactPage'
import { MarketingHomePage } from './pages/MarketingHomePage'
import { ModelsPage } from './pages/ModelsPage'
import { ModelDetailPage } from './pages/ModelDetailPage'
import { PlansPage } from './pages/PlansPage'
import { db } from './firebase'
import {
  addGuestChecklistCollection,
  addGuestChecklistItem,
  addGuestJournal,
  addGuestModel,
  addGuestTrade,
  deleteGuestJournal,
  deleteGuestModel,
  deleteGuestChecklistCollection,
  deleteGuestChecklistItem,
  deleteGuestTrade,
  getGuestChecklistItems,
  getGuestJournals,
  saveGuestChecklistItems,
  updateGuestChecklistItem,
  updateGuestTrade,
} from './lib/userStorageService'
import {
  setChecklistCollections,
  setChecklistItems,
} from './store/slices/checklistSlice'
import { setJournals } from './store/slices/journalsSlice'
import { setModels } from './store/slices/modelsSlice'
import { setTrades } from './store/slices/tradesSlice'
import { appTheme } from './theme'
import type { ChecklistItem, TradeJournalEntry } from './types'

function omitUndefined<T extends Record<string, unknown>>(value: T) {
  return Object.fromEntries(
    Object.entries(value).filter(([, fieldValue]) => fieldValue !== undefined),
  )
}

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  RadialLinearScale,
  Tooltip,
)

function AppContent() {
  const feedback = useAppFeedback()
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.auth.user)
  const userId = user?.accountType === 'pro' ? user.uid : null
  const isGuestUser = user?.accountType === 'guest'
  const trades = useAppSelector((state) => state.trades.items)
  const checklistItems = useAppSelector((state) => state.checklist.items)
  const checklistCollections = useAppSelector((state) => state.checklist.collections)
  const journals = useAppSelector((state) => state.journals.items)
  const models = useAppSelector((state) => state.models.items)

  const createJournal = async (entry: { name: string; strategy: string }) => {
    if (isGuestUser) {
      const guestJournals = getGuestJournals()

      if (guestJournals.length >= 2) {
        throw new Error('Guest users can create up to 2 journals.')
      }

      dispatch(setJournals(addGuestJournal(entry)))
      return
    }

    if (!userId) {
      throw new Error('User must be logged in')
    }

    await addDoc(collection(db, 'users', userId, 'journals'), {
      ...entry,
      createdAt: serverTimestamp(),
    })
  }

  const deleteJournal = async (id: string) => {
    if (isGuestUser) {
      const value = deleteGuestJournal(id)
      dispatch(setJournals(value.journals))
      dispatch(setTrades(value.trades))
      return
    }

    if (!userId) {
      throw new Error('User must be logged in')
    }

    const batch = writeBatch(db)
    const tradesForJournalQuery = query(
      collection(db, 'users', userId, 'trades'),
      where('journalId', '==', id),
    )
    const snapshot = await getDocs(tradesForJournalQuery)

    snapshot.forEach((snapshotDoc) => {
      batch.delete(snapshotDoc.ref)
    })

    batch.delete(doc(db, 'users', userId, 'journals', id))
    await batch.commit()
  }

  const createModel = async (entry: { name: string; description: string }) => {
    if (isGuestUser) {
      dispatch(setModels(addGuestModel(entry)))
      return
    }

    if (!userId) {
      throw new Error('User must be logged in')
    }

    await addDoc(collection(db, 'users', userId, 'models'), {
      ...entry,
      createdAt: serverTimestamp(),
    })
  }

  const deleteModel = async (id: string) => {
    if (isGuestUser) {
      dispatch(setModels(deleteGuestModel(id)))
      return
    }

    if (!userId) {
      throw new Error('User must be logged in')
    }

    await deleteDoc(doc(db, 'users', userId, 'models', id))
  }

  const addTrade = async (entry: Omit<TradeJournalEntry, 'id'>) => {
    if (isGuestUser) {
      dispatch(setTrades(addGuestTrade(entry)))
      feedback.showNotification('Trade entry saved.')
      return
    }

    if (!userId) {
      throw new Error('User must be logged in')
    }

    await addDoc(collection(db, 'users', userId, 'trades'), {
      ...entry,
      createdAt: serverTimestamp(),
    })
    feedback.showNotification('Trade entry saved.')
  }

  const updateTrade = async (id: string, value: Partial<TradeJournalEntry>) => {
    if (isGuestUser) {
      dispatch(setTrades(updateGuestTrade(id, value)))
      feedback.showNotification('Trade entry updated.')
      return
    }

    if (!userId) {
      throw new Error('User must be logged in')
    }

    await updateDoc(doc(db, 'users', userId, 'trades', id) as never, value as never)
    feedback.showNotification('Trade entry updated.')
  }

  const deleteTrade = async (id: string) => {
    if (isGuestUser) {
      dispatch(setTrades(deleteGuestTrade(id)))
      return
    }

    if (!userId) {
      throw new Error('User must be logged in')
    }

    await deleteDoc(doc(db, 'users', userId, 'trades', id))
  }

  const createChecklistCollection = async (entry: { name: string; description: string }) => {
    if (isGuestUser) {
      dispatch(setChecklistCollections(addGuestChecklistCollection(entry)))
      feedback.showNotification('Checklist collection created.')
      return
    }

    if (!userId) {
      throw new Error('User must be logged in')
    }

    await addDoc(collection(db, 'users', userId, 'checklistCollections'), {
      ...entry,
      createdAt: serverTimestamp(),
    })
    feedback.showNotification('Checklist collection created.')
  }

  const deleteChecklistCollection = async (id: string) => {
    if (isGuestUser) {
      const value = deleteGuestChecklistCollection(id)
      dispatch(setChecklistCollections(value.collections))
      dispatch(setChecklistItems(value.items))
      feedback.showNotification('Checklist collection deleted.')
      return
    }

    if (!userId) {
      throw new Error('User must be logged in')
    }

    const batch = writeBatch(db)
    const checklistItemsQuery = query(
      collection(db, 'users', userId, 'checklists'),
      where('checklistCollectionId', '==', id),
    )
    const snapshot = await getDocs(checklistItemsQuery)

    snapshot.forEach((snapshotDoc) => {
      batch.delete(snapshotDoc.ref)
    })

    batch.delete(doc(db, 'users', userId, 'checklistCollections', id))
    await batch.commit()
    feedback.showNotification('Checklist collection deleted.')
  }

  const addChecklistItem = async (
    entry: Omit<ChecklistItem, 'id' | 'createdAt' | 'completed'> & { completed?: boolean },
  ) => {
    if (isGuestUser) {
      dispatch(
        setChecklistItems(
          addGuestChecklistItem({
            ...entry,
            completed: entry.completed ?? false,
          }),
        ),
      )
      feedback.showNotification('Checklist item added.')
      return
    }

    if (!userId) {
      throw new Error('User must be logged in')
    }

    await addDoc(
      collection(db, 'users', userId, 'checklists'),
      omitUndefined({
        ...entry,
        completed: entry.completed ?? false,
        createdAt: serverTimestamp(),
      }),
    )
    feedback.showNotification('Checklist item added.')
  }

  const deleteChecklistItem = async (item: ChecklistItem) => {
    if (isGuestUser) {
      dispatch(setChecklistItems(deleteGuestChecklistItem(item)))
      feedback.showNotification('Checklist item deleted.')
      return
    }

    if (!userId) {
      throw new Error('User must be logged in')
    }

    if (item.kind === 'section') {
      const batch = writeBatch(db)
      const childItems = checklistItems.filter((candidate) => candidate.sectionId === item.id)

      batch.delete(doc(db, 'users', userId, 'checklists', item.id))
      childItems.forEach((childItem) => {
        batch.delete(doc(db, 'users', userId, 'checklists', childItem.id))
      })
      await batch.commit()
    } else {
      await deleteDoc(doc(db, 'users', userId, 'checklists', item.id))
    }

    feedback.showNotification('Checklist item deleted.')
  }

  const updateChecklistItem = async (id: string, value: Partial<ChecklistItem>) => {
    if (isGuestUser) {
      dispatch(setChecklistItems(updateGuestChecklistItem(id, value)))
      return
    }

    if (!userId) {
      throw new Error('User must be logged in')
    }

    await updateDoc(
      doc(db, 'users', userId, 'checklists', id) as never,
      omitUndefined(value as Record<string, unknown>) as never,
    )
  }

  const reorderChecklistItems = async (
    entries: Array<Pick<ChecklistItem, 'id' | 'order' | 'sectionId'>>,
  ) => {
    if (isGuestUser) {
      let nextItems = getGuestChecklistItems()

      entries.forEach((entry) => {
        nextItems = nextItems.map((item) =>
          item.id === entry.id
            ? {
                ...item,
                order: entry.order,
                sectionId: entry.sectionId,
              }
            : item,
        )
      })

      saveGuestChecklistItems(nextItems)
      dispatch(setChecklistItems(nextItems))
      return
    }

    if (!userId) {
      throw new Error('User must be logged in')
    }

    const batch = writeBatch(db)

    entries.forEach((entry) => {
      batch.update(
        doc(db, 'users', userId, 'checklists', entry.id),
        omitUndefined({
          order: entry.order,
          sectionId: entry.sectionId,
        }),
      )
    })

    await batch.commit()
  }

  return (
    <>
      <Routes>
        <Route path="/login" element={<AuthPage />} />
        <Route element={<MarketingLayout />}>
          <Route index element={<MarketingHomePage />} />
          <Route path="/plans" element={<PlansPage />} />
          <Route path="/demo" element={<DemoPage />} />
          <Route path="/tutorial" element={<TutorialPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Route>
        <Route path="/admin" element={<AdminPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/app" element={<AppLayout />}>
            <Route index element={<OverviewPage trades={trades} />} />
            <Route
              path="journal"
              element={
                <JournalCollectionsPage
                  journals={journals}
                  onCreateJournal={createJournal}
                  onDeleteJournal={deleteJournal}
                />
              }
            />
            <Route
              path="journal/:journalId"
              element={
                <JournalPage
                  journals={journals}
                  models={models}
                  onAddTrade={addTrade}
                  onDeleteTrade={deleteTrade}
                  onUpdateTrade={updateTrade}
                  trades={trades}
                />
              }
            />
            <Route
              path="models"
              element={
                isGuestUser ? (
                  <Navigate replace to="/app/dashboard" />
                ) : (
                  <ModelsPage
                    models={models}
                    onCreateModel={createModel}
                    onDeleteModel={deleteModel}
                  />
                )
              }
            />
            <Route
              path="models/:modelId"
              element={
                isGuestUser ? (
                  <Navigate replace to="/app/dashboard" />
                ) : (
                  <ModelDetailPage models={models} trades={trades} />
                )
              }
            />
            <Route path="dashboard" element={<DashboardPage trades={trades} />} />
            <Route
              path="checklist"
              element={
                <ChecklistCollectionsPage
                  collections={checklistCollections}
                  onCreateCollection={async (entry) => {
                    try {
                      await createChecklistCollection(entry)
                    } catch (error) {
                      feedback.showError(error, 'Unable to create checklist collection.')
                    }
                  }}
                  onDeleteCollection={async (id) => {
                    try {
                      await deleteChecklistCollection(id)
                    } catch (error) {
                      feedback.showError(error, 'Unable to delete checklist collection.')
                    }
                  }}
                />
              }
            />
            <Route
              path="checklist/:checklistCollectionId"
              element={
                <ChecklistPage
                  collections={checklistCollections}
                  items={checklistItems}
                  onAddItem={async (entry) => {
                    try {
                      await addChecklistItem(entry)
                    } catch (error) {
                      feedback.showError(error, 'Unable to add checklist item.')
                    }
                  }}
                  onDeleteItem={async (item) => {
                    try {
                      await deleteChecklistItem(item)
                    } catch (error) {
                      feedback.showError(error, 'Unable to delete checklist item.')
                    }
                  }}
                  onUpdateItem={async (id, value) => {
                    try {
                      await updateChecklistItem(id, value)
                    } catch (error) {
                      feedback.showError(error, 'Unable to update checklist item.')
                    }
                  }}
                  onReorderItems={async (entries) => {
                    try {
                      await reorderChecklistItems(entries)
                    } catch (error) {
                      feedback.showError(error, 'Unable to reorder checklist items.')
                    }
                  }}
                />
              }
            />
          </Route>
        </Route>
        <Route path="/journal" element={<Navigate replace to="/app/journal" />} />
        <Route path="/dashboard" element={<Navigate replace to="/app/dashboard" />} />
        <Route path="/checklist" element={<Navigate replace to="/app/checklist" />} />
        <Route path="/app/messages" element={<Navigate replace to="/admin" />} />
        <Route path="/about" element={<Navigate replace to="/demo" />} />
        <Route path="*" element={<Navigate replace to="/" />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <BrowserRouter>
        <AppBootstrap />
        <AppContent />
        <GlobalFeedback />
      </BrowserRouter>
    </ThemeProvider>
  )
}
