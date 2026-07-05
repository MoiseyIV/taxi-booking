export interface Exercise {
  id: string
  name: string
  sets: number
  reps: string
  notes?: string
}

export interface SplitDay {
  id: string
  dayNumber: number
  name: string
  exercises: Exercise[]
}

export interface WorkoutSplit {
  id: string
  name: string
  trainingDaysPerWeek: number
  days: SplitDay[]
}

export interface SetLog {
  weight: number
  reps: number
}

export interface ExerciseLog {
  exerciseId: string
  exerciseName: string
  sets: SetLog[]
}

export interface CalendarEntry {
  date: string
  type: 'rest' | 'workout'
  splitDayId?: string
  workoutName?: string
  exerciseLogs?: ExerciseLog[]
  notes?: string
}

export interface BodyStat {
  id: string
  date: string
  weight: number
}

export interface ExercisePR {
  id: string
  exerciseId: string
  exerciseName: string
  weight: number
  reps: number
  date: string
}

export interface AppData {
  split: WorkoutSplit | null
  calendarEntries: CalendarEntry[]
  bodyStats: BodyStat[]
  exercisePRs: ExercisePR[]
  height: number | null
  userName: string
}

export const DEFAULT_APP_DATA: AppData = {
  split: null,
  calendarEntries: [],
  bodyStats: [],
  exercisePRs: [],
  height: null,
  userName: '',
}
