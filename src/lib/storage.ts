import type { AppData } from '../types'
import { DEFAULT_APP_DATA } from '../types'

const STORAGE_KEY = 'gymtracker-data'

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_APP_DATA }
    const parsed = JSON.parse(raw) as AppData
    return { ...DEFAULT_APP_DATA, ...parsed }
  } catch {
    return { ...DEFAULT_APP_DATA }
  }
}

export function saveData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function exportData(data: AppData): string {
  return JSON.stringify(data, null, 2)
}

export function importData(json: string): AppData {
  const parsed = JSON.parse(json) as AppData
  return { ...DEFAULT_APP_DATA, ...parsed }
}

export function clearData(): void {
  localStorage.removeItem(STORAGE_KEY)
}
