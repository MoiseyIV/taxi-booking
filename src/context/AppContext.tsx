import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import type { AppData, CalendarEntry, WorkoutSplit, BodyStat, ExercisePR, ExerciseLog } from '../types'
import { loadData, saveData } from '../lib/storage'
import { generateId } from '../lib/utils'

interface AppContextType {
  data: AppData
  setUserName: (name: string) => void
  setHeight: (height: number) => void
  setSplit: (split: WorkoutSplit | null) => void
  addCalendarEntry: (entry: CalendarEntry) => void
  removeCalendarEntry: (date: string) => void
  getCalendarEntry: (date: string) => CalendarEntry | undefined
  addBodyStat: (weight: number, date?: string) => void
  removeBodyStat: (id: string) => void
  updateExercisePR: (exerciseId: string, exerciseName: string, weight: number, reps: number) => void
  importAppData: (data: AppData) => void
  resetAppData: () => void
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(loadData)

  useEffect(() => {
    saveData(data)
  }, [data])

  const update = useCallback((updater: (prev: AppData) => AppData) => {
    setData(updater)
  }, [])

  const setUserName = useCallback((name: string) => {
    update((prev) => ({ ...prev, userName: name }))
  }, [update])

  const setHeight = useCallback((height: number) => {
    update((prev) => ({ ...prev, height }))
  }, [update])

  const setSplit = useCallback((split: WorkoutSplit | null) => {
    update((prev) => ({ ...prev, split }))
  }, [update])

  const addCalendarEntry = useCallback((entry: CalendarEntry) => {
    update((prev) => ({
      ...prev,
      calendarEntries: [
        ...prev.calendarEntries.filter((e) => e.date !== entry.date),
        entry,
      ],
    }))
  }, [update])

  const removeCalendarEntry = useCallback((date: string) => {
    update((prev) => ({
      ...prev,
      calendarEntries: prev.calendarEntries.filter((e) => e.date !== date),
    }))
  }, [update])

  const getCalendarEntry = useCallback(
    (date: string) => data.calendarEntries.find((e) => e.date === date),
    [data.calendarEntries]
  )

  const addBodyStat = useCallback((weight: number, date?: string) => {
    const stat: BodyStat = {
      id: generateId(),
      date: date ?? new Date().toISOString().split('T')[0],
      weight,
    }
    update((prev) => ({
      ...prev,
      bodyStats: [...prev.bodyStats, stat].sort((a, b) => a.date.localeCompare(b.date)),
    }))
  }, [update])

  const removeBodyStat = useCallback((id: string) => {
    update((prev) => ({
      ...prev,
      bodyStats: prev.bodyStats.filter((s) => s.id !== id),
    }))
  }, [update])

  const updateExercisePR = useCallback(
    (exerciseId: string, exerciseName: string, weight: number, reps: number) => {
      const date = new Date().toISOString().split('T')[0]
      update((prev) => {
        const existing = prev.exercisePRs.find((pr) => pr.exerciseId === exerciseId)
        if (existing && existing.weight >= weight) return prev
        const filtered = prev.exercisePRs.filter((pr) => pr.exerciseId !== exerciseId)
        const pr: ExercisePR = {
          id: generateId(),
          exerciseId,
          exerciseName,
          weight,
          reps,
          date,
        }
        return { ...prev, exercisePRs: [...filtered, pr] }
      })
    },
    [update]
  )

  const importAppData = useCallback((newData: AppData) => {
    setData(newData)
  }, [])

  const resetAppData = useCallback(() => {
    setData(loadData())
    localStorage.removeItem('gymtracker-data')
    setData({
      split: null,
      calendarEntries: [],
      bodyStats: [],
      exercisePRs: [],
      height: null,
      userName: '',
    })
  }, [])

  return (
    <AppContext.Provider
      value={{
        data,
        setUserName,
        setHeight,
        setSplit,
        addCalendarEntry,
        removeCalendarEntry,
        getCalendarEntry,
        addBodyStat,
        removeBodyStat,
        updateExercisePR,
        importAppData,
        resetAppData,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}

export type { ExerciseLog }
