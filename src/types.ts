export type TradeOutcome = 'Win' | 'Lose'

export interface AppUser {
  uid: string
  email: string | null
  displayName: string | null
  photoURL: string | null
  accountType: 'guest' | 'pro'
}

export interface CustomField {
  id: string
  label: string
  value: string
}

export interface JournalCollection {
  id: string
  name: string
  strategy: string
  createdAt?: string
}

export interface TradeModel {
  id: string
  name: string
  description: string
  createdAt?: string
}

export interface ChecklistCollection {
  id: string
  name: string
  description: string
  createdAt?: string
}

export interface TradeJournalEntry {
  id: string
  journalId?: string
  date: string
  initialCapital: number
  currentCapital: number
  asset: string
  assetType: string
  session: string
  direction: string
  outcome: TradeOutcome
  amount: number
  description: string
  tag: string[]
  entryModelId?: string
  entryModel: string
  entryTime: string
  exitTime: string
  rating: number
  screenshotUrl?: string
  screenshotPath?: string
  createdAt?: string
  customFields: CustomField[]
}

export interface ChecklistItem {
  id: string
  checklistCollectionId?: string
  title: string
  completed: boolean
  kind: 'section' | 'item'
  sectionId?: string
  order: number
  createdAt?: string
}

export interface WidgetConfig {
  id: string
  label: string
  enabled: boolean
}
