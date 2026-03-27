import type {
  AppUser,
  ChecklistCollection,
  ChecklistItem,
  JournalCollection,
  TradeJournalEntry,
  TradeModel,
} from '../types'

const guestUserKey = 'allyouneedjournal.guest.user'
const guestJournalsKey = 'allyouneedjournal.guest.journals'
const guestModelsKey = 'allyouneedjournal.guest.models'
const guestTradesKey = 'allyouneedjournal.guest.trades'
const guestChecklistCollectionsKey = 'allyouneedjournal.guest.checklistCollections'
const guestChecklistItemsKey = 'allyouneedjournal.guest.checklistItems'
const proPaymentReadyKey = 'allyouneedjournal.pro.paymentReady'

function storage() {
  return window.localStorage
}

function createId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `id_${Date.now()}_${Math.random().toString(36).slice(2)}`
}

function readArray<T>(key: string): T[] {
  try {
    const rawValue = storage().getItem(key)
    if (!rawValue) {
      return []
    }

    const parsed = JSON.parse(rawValue) as unknown
    return Array.isArray(parsed) ? (parsed as T[]) : []
  } catch {
    return []
  }
}

function writeArray<T>(key: string, value: T[]) {
  storage().setItem(key, JSON.stringify(value))
}

export function getGuestSessionUser(): AppUser | null {
  try {
    const rawValue = storage().getItem(guestUserKey)

    if (!rawValue) {
      return null
    }

    const parsed = JSON.parse(rawValue) as Partial<AppUser>

    if (!parsed.uid || parsed.accountType !== 'guest') {
      return null
    }

    return {
      uid: parsed.uid,
      email: null,
      displayName: parsed.displayName ?? 'Guest',
      photoURL: null,
      accountType: 'guest',
    }
  } catch {
    return null
  }
}

export function startGuestSession(name: string): AppUser {
  const guestUser: AppUser = {
    uid: `guest_${createId()}`,
    email: null,
    displayName: name.trim() || 'Guest',
    photoURL: null,
    accountType: 'guest',
  }

  storage().setItem(guestUserKey, JSON.stringify(guestUser))
  return guestUser
}

export function clearGuestSession() {
  storage().removeItem(guestUserKey)
}

export function isProPaymentReady() {
  return storage().getItem(proPaymentReadyKey) === 'true'
}

export function markProPaymentReady() {
  storage().setItem(proPaymentReadyKey, 'true')
}

export function clearProPaymentReady() {
  storage().removeItem(proPaymentReadyKey)
}

export function getGuestJournals() {
  return readArray<JournalCollection>(guestJournalsKey)
}

export function saveGuestJournals(value: JournalCollection[]) {
  writeArray(guestJournalsKey, value)
}

export function addGuestJournal(entry: Omit<JournalCollection, 'id'>) {
  const nextValue = [
    {
      ...entry,
      id: createId(),
      createdAt: new Date().toISOString(),
    },
    ...getGuestJournals(),
  ]
  saveGuestJournals(nextValue)
  return nextValue
}

export function deleteGuestJournal(id: string) {
  const nextJournals = getGuestJournals().filter((entry) => entry.id !== id)
  const nextTrades = getGuestTrades().filter((entry) => entry.journalId !== id)

  saveGuestJournals(nextJournals)
  saveGuestTrades(nextTrades)

  return { journals: nextJournals, trades: nextTrades }
}

export function getGuestModels() {
  return readArray<TradeModel>(guestModelsKey)
}

export function saveGuestModels(value: TradeModel[]) {
  writeArray(guestModelsKey, value)
}

export function addGuestModel(entry: Omit<TradeModel, 'id'>) {
  const nextValue = [
    {
      ...entry,
      id: createId(),
      createdAt: new Date().toISOString(),
    },
    ...getGuestModels(),
  ]
  saveGuestModels(nextValue)
  return nextValue
}

export function deleteGuestModel(id: string) {
  const nextValue = getGuestModels().filter((entry) => entry.id !== id)
  saveGuestModels(nextValue)
  return nextValue
}

export function getGuestTrades() {
  return readArray<TradeJournalEntry>(guestTradesKey)
}

export function saveGuestTrades(value: TradeJournalEntry[]) {
  writeArray(guestTradesKey, value)
}

export function addGuestTrade(entry: Omit<TradeJournalEntry, 'id'>) {
  const nextValue = [
    {
      ...entry,
      id: createId(),
      createdAt: new Date().toISOString(),
    },
    ...getGuestTrades(),
  ]
  saveGuestTrades(nextValue)
  return nextValue
}

export function updateGuestTrade(id: string, value: Partial<TradeJournalEntry>) {
  const nextValue = getGuestTrades().map((entry) =>
    entry.id === id ? { ...entry, ...value } : entry,
  )
  saveGuestTrades(nextValue)
  return nextValue
}

export function deleteGuestTrade(id: string) {
  const nextValue = getGuestTrades().filter((entry) => entry.id !== id)
  saveGuestTrades(nextValue)
  return nextValue
}

export function getGuestChecklistCollections() {
  return readArray<ChecklistCollection>(guestChecklistCollectionsKey)
}

export function saveGuestChecklistCollections(value: ChecklistCollection[]) {
  writeArray(guestChecklistCollectionsKey, value)
}

export function addGuestChecklistCollection(entry: Omit<ChecklistCollection, 'id'>) {
  const nextValue = [
    {
      ...entry,
      id: createId(),
      createdAt: new Date().toISOString(),
    },
    ...getGuestChecklistCollections(),
  ]
  saveGuestChecklistCollections(nextValue)
  return nextValue
}

export function deleteGuestChecklistCollection(id: string) {
  const nextCollections = getGuestChecklistCollections().filter((entry) => entry.id !== id)
  const nextChecklistItems = getGuestChecklistItems().filter(
    (entry) => entry.checklistCollectionId !== id,
  )

  saveGuestChecklistCollections(nextCollections)
  saveGuestChecklistItems(nextChecklistItems)

  return { collections: nextCollections, items: nextChecklistItems }
}

export function getGuestChecklistItems() {
  return readArray<ChecklistItem>(guestChecklistItemsKey)
}

export function saveGuestChecklistItems(value: ChecklistItem[]) {
  writeArray(guestChecklistItemsKey, value)
}

export function addGuestChecklistItem(
  entry: Omit<ChecklistItem, 'id' | 'createdAt'>,
) {
  const nextValue = [
    {
      ...entry,
      id: createId(),
      createdAt: new Date().toISOString(),
    },
    ...getGuestChecklistItems(),
  ]
  saveGuestChecklistItems(nextValue)
  return nextValue
}

export function updateGuestChecklistItem(id: string, value: Partial<ChecklistItem>) {
  const nextValue = getGuestChecklistItems().map((entry) =>
    entry.id === id ? { ...entry, ...value } : entry,
  )
  saveGuestChecklistItems(nextValue)
  return nextValue
}

export function deleteGuestChecklistItem(item: ChecklistItem) {
  if (item.kind === 'section') {
    const nextValue = getGuestChecklistItems().filter(
      (entry) => entry.id !== item.id && entry.sectionId !== item.id,
    )
    saveGuestChecklistItems(nextValue)
    return nextValue
  }

  const nextValue = getGuestChecklistItems().filter((entry) => entry.id !== item.id)
  saveGuestChecklistItems(nextValue)
  return nextValue
}
