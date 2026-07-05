import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { PageAction } from '../components/layout/Page'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { ArrowLeft, Plus, Check, Trophy } from 'lucide-react'
import { toDateString } from '../lib/utils'
import type { ExerciseLog, SetLog } from '../types'

export function WorkoutPage() {
  const { dayId } = useParams<{ dayId: string }>()
  const navigate = useNavigate()
  const { data, addCalendarEntry, getCalendarEntry, updateExercisePR } = useApp()

  const day = data.split?.days.find((d) => d.id === dayId)
  const today = toDateString(new Date())
  const todayEntry = getCalendarEntry(today)

  const [logs, setLogs] = useState<Record<string, SetLog[]>>(() => {
    const initial: Record<string, SetLog[]> = {}
    day?.exercises.forEach((ex) => {
      const existing = todayEntry?.exerciseLogs?.find((l) => l.exerciseId === ex.id)
      if (existing) {
        initial[ex.id] = existing.sets
      } else {
        initial[ex.id] = Array.from({ length: ex.sets }, () => ({ weight: 0, reps: 0 }))
      }
    })
    return initial
  })

  const [completed, setCompleted] = useState<Set<string>>(new Set())

  if (!day) {
    return (
      <PageAction className="text-center">
        <p className="text-text-muted">Scheda non trovata</p>
        <Button className="mt-4" onClick={() => navigate('/split')}>
          Torna allo split
        </Button>
      </PageAction>
    )
  }

  const updateSet = (exerciseId: string, setIndex: number, field: 'weight' | 'reps', value: number) => {
    setLogs((prev) => {
      const sets = [...(prev[exerciseId] ?? [])]
      sets[setIndex] = { ...sets[setIndex], [field]: value }
      return { ...prev, [exerciseId]: sets }
    })
  }

  const addSet = (exerciseId: string) => {
    setLogs((prev) => ({
      ...prev,
      [exerciseId]: [...(prev[exerciseId] ?? []), { weight: 0, reps: 0 }],
    }))
  }

  const toggleComplete = (exerciseId: string) => {
    setCompleted((prev) => {
      const next = new Set(prev)
      if (next.has(exerciseId)) next.delete(exerciseId)
      else next.add(exerciseId)
      return next
    })
  }

  const getPR = (exerciseId: string) => {
    return data.exercisePRs.find((pr) => pr.exerciseId === exerciseId)
  }

  const finishWorkout = () => {
    const exerciseLogs: ExerciseLog[] = day.exercises
      .filter((ex) => logs[ex.id]?.some((s) => s.weight > 0 || s.reps > 0))
      .map((ex) => ({
        exerciseId: ex.id,
        exerciseName: ex.name,
        sets: logs[ex.id].filter((s) => s.weight > 0 || s.reps > 0),
      }))

    exerciseLogs.forEach((log) => {
      const bestSet = log.sets.reduce((best, s) =>
        s.weight > best.weight ? s : best
      , { weight: 0, reps: 0 })
      if (bestSet.weight > 0) {
        updateExercisePR(log.exerciseId, log.exerciseName, bestSet.weight, bestSet.reps)
      }
    })

    addCalendarEntry({
      date: today,
      type: 'workout',
      splitDayId: day.id,
      workoutName: day.name,
      exerciseLogs,
    })

    navigate('/')
  }

  return (
    <PageAction>
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-text-muted mb-4 hover:text-text"
      >
        <ArrowLeft size={18} /> Indietro
      </button>

      <header className="mb-6">
        <h1 className="text-2xl font-bold">{day.name}</h1>
        <p className="text-text-muted">
          {day.exercises.length} esercizi · Giorno {day.dayNumber}
        </p>
      </header>

      <div className="space-y-4">
        {day.exercises.map((exercise) => {
          const pr = getPR(exercise.id)
          const sets = logs[exercise.id] ?? []
          const isDone = completed.has(exercise.id)

          return (
            <Card key={exercise.id} className={isDone ? 'opacity-60' : ''}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold">{exercise.name}</h3>
                  <p className="text-sm text-text-muted">
                    Target: {exercise.sets} × {exercise.reps}
                  </p>
                  {pr && (
                    <p className="text-xs text-primary flex items-center gap-1 mt-1">
                      <Trophy size={12} /> PR: {pr.weight} kg × {pr.reps}
                    </p>
                  )}
                  {exercise.notes && (
                    <p className="text-xs text-text-muted mt-1">{exercise.notes}</p>
                  )}
                </div>
                <button
                  onClick={() => toggleComplete(exercise.id)}
                  className={`p-2 rounded-full transition-colors ${
                    isDone ? 'bg-primary text-white' : 'bg-surface-light text-text-muted'
                  }`}
                >
                  <Check size={18} />
                </button>
              </div>

              <div className="space-y-2">
                <div className="grid grid-cols-[2rem_1fr_1fr_2rem] gap-2 text-xs text-text-muted px-1">
                  <span>#</span>
                  <span>Kg</span>
                  <span>Reps</span>
                  <span />
                </div>
                {sets.map((set, i) => (
                  <div
                    key={i}
                    className="grid grid-cols-[2rem_1fr_1fr_2rem] gap-2 items-center"
                  >
                    <span className="text-sm text-text-muted text-center">{i + 1}</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      placeholder="0"
                      value={set.weight || ''}
                      onChange={(e) =>
                        updateSet(exercise.id, i, 'weight', parseFloat(e.target.value) || 0)
                      }
                      className="bg-surface-light rounded-lg px-3 py-2 text-center text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                    <input
                      type="number"
                      inputMode="numeric"
                      placeholder="0"
                      value={set.reps || ''}
                      onChange={(e) =>
                        updateSet(exercise.id, i, 'reps', parseInt(e.target.value) || 0)
                      }
                      className="bg-surface-light rounded-lg px-3 py-2 text-center text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                    <span />
                  </div>
                ))}
              </div>

              <button
                onClick={() => addSet(exercise.id)}
                className="mt-2 text-sm text-primary flex items-center gap-1"
              >
                <Plus size={14} /> Aggiungi serie
              </button>
            </Card>
          )
        })}
      </div>

      <div className="fixed left-0 right-0 px-4 sticky-bottom-action z-30">
        <div className="max-w-lg mx-auto">
          <Button onClick={finishWorkout} size="lg" className="w-full shadow-lg shadow-primary/20">
            Completa allenamento
          </Button>
        </div>
      </div>
    </PageAction>
  )
}
