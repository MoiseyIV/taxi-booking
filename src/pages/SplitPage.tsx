import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { Input } from '../components/ui/Input'
import { Plus, Trash2, ChevronRight, GripVertical, Pencil } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { WorkoutSplit, SplitDay, Exercise } from '../types'
import { generateId } from '../lib/utils'

export function SplitPage() {
  const { data, setSplit } = useApp()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [splitName, setSplitName] = useState(data.split?.name ?? 'Il mio split')
  const [trainingDays, setTrainingDays] = useState(data.split?.trainingDaysPerWeek ?? 5)
  const [days, setDays] = useState<SplitDay[]>(data.split?.days ?? [])
  const [exerciseModal, setExerciseModal] = useState<{ dayId: string; exercise?: Exercise } | null>(null)
  const [exerciseName, setExerciseName] = useState('')
  const [exerciseSets, setExerciseSets] = useState('3')
  const [exerciseReps, setExerciseReps] = useState('10')
  const [exerciseNotes, setExerciseNotes] = useState('')
  const [dayNameModal, setDayNameModal] = useState<{ dayId: string; name: string } | null>(null)

  const defaultDayNames = ['Petto', 'Schiena', 'Spalle', 'Gambe', 'Braccia', 'Core', 'Cardio']

  const startEditing = () => {
    if (data.split) {
      setSplitName(data.split.name)
      setTrainingDays(data.split.trainingDaysPerWeek)
      setDays([...data.split.days])
    } else {
      initializeDays(trainingDays)
    }
    setEditing(true)
  }

  const initializeDays = (count: number) => {
    const newDays: SplitDay[] = Array.from({ length: count }, (_, i) => ({
      id: generateId(),
      dayNumber: i + 1,
      name: defaultDayNames[i] ?? `Giorno ${i + 1}`,
      exercises: [],
    }))
    setDays(newDays)
  }

  const handleDaysCountChange = (count: number) => {
    const clamped = Math.max(1, Math.min(7, count))
    setTrainingDays(clamped)
    if (days.length < clamped) {
      const added = Array.from({ length: clamped - days.length }, (_, i) => ({
        id: generateId(),
        dayNumber: days.length + i + 1,
        name: defaultDayNames[days.length + i] ?? `Giorno ${days.length + i + 1}`,
        exercises: [],
      }))
      setDays([...days, ...added])
    } else if (days.length > clamped) {
      setDays(days.slice(0, clamped))
    }
  }

  const saveSplit = () => {
    const split: WorkoutSplit = {
      id: data.split?.id ?? generateId(),
      name: splitName,
      trainingDaysPerWeek: trainingDays,
      days: days.map((d, i) => ({ ...d, dayNumber: i + 1 })),
    }
    setSplit(split)
    setEditing(false)
  }

  const openAddExercise = (dayId: string) => {
    setExerciseName('')
    setExerciseSets('3')
    setExerciseReps('10')
    setExerciseNotes('')
    setExerciseModal({ dayId })
  }

  const openEditExercise = (dayId: string, exercise: Exercise) => {
    setExerciseName(exercise.name)
    setExerciseSets(String(exercise.sets))
    setExerciseReps(exercise.reps)
    setExerciseNotes(exercise.notes ?? '')
    setExerciseModal({ dayId, exercise })
  }

  const saveExercise = () => {
    if (!exerciseModal || !exerciseName.trim()) return
    const exercise: Exercise = {
      id: exerciseModal.exercise?.id ?? generateId(),
      name: exerciseName.trim(),
      sets: parseInt(exerciseSets) || 3,
      reps: exerciseReps,
      notes: exerciseNotes || undefined,
    }
    setDays(
      days.map((d) => {
        if (d.id !== exerciseModal.dayId) return d
        const exists = d.exercises.find((e) => e.id === exercise.id)
        if (exists) {
          return {
            ...d,
            exercises: d.exercises.map((e) => (e.id === exercise.id ? exercise : e)),
          }
        }
        return { ...d, exercises: [...d.exercises, exercise] }
      })
    )
    setExerciseModal(null)
  }

  const deleteExercise = (dayId: string, exerciseId: string) => {
    setDays(
      days.map((d) =>
        d.id === dayId
          ? { ...d, exercises: d.exercises.filter((e) => e.id !== exerciseId) }
          : d
      )
    )
  }

  const saveDayName = () => {
    if (!dayNameModal) return
    setDays(
      days.map((d) =>
        d.id === dayNameModal.dayId ? { ...d, name: dayNameModal.name } : d
      )
    )
    setDayNameModal(null)
  }

  if (!editing && data.split) {
    return (
      <div className="px-4 pt-6 pb-4 max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">{data.split.name}</h1>
            <p className="text-text-muted text-sm">
              {data.split.trainingDaysPerWeek} giorni a settimana
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={startEditing}>
            <Pencil size={16} className="mr-1" /> Modifica
          </Button>
        </div>

        <div className="space-y-3">
          {data.split.days.map((day) => (
            <Card key={day.id}>
              <button
                onClick={() => navigate(`/allenamento/${day.id}`)}
                className="w-full text-left"
              >
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-semibold text-lg">{day.name}</p>
                    <p className="text-sm text-text-muted">
                      Giorno {day.dayNumber} · {day.exercises.length} esercizi
                    </p>
                  </div>
                  <ChevronRight className="text-text-muted" size={20} />
                </div>
              </button>
              {day.exercises.length > 0 && (
                <div className="mt-2 pt-2 border-t border-surface-light space-y-1">
                  {day.exercises.slice(0, 3).map((ex) => (
                    <p key={ex.id} className="text-sm text-text-muted">
                      {ex.name} — {ex.sets}x{ex.reps}
                    </p>
                  ))}
                  {day.exercises.length > 3 && (
                    <p className="text-xs text-text-muted">
                      +{day.exercises.length - 3} altri...
                    </p>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (!editing) {
    return (
      <div className="px-4 pt-6 pb-4 max-w-lg mx-auto text-center">
        <h1 className="text-2xl font-bold mb-2">Il tuo Split</h1>
        <p className="text-text-muted mb-8">
          Crea il programma di allenamento personalizzato con i tuoi giorni ed esercizi
        </p>
        <Card className="py-12 border border-dashed border-surface-light">
          <p className="text-text-muted mb-4">Nessuno split configurato</p>
          <Button onClick={startEditing}>Crea split</Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="px-4 pt-6 pb-4 max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Configura Split</h1>
        <Button size="sm" onClick={saveSplit}>Salva</Button>
      </div>

      <div className="space-y-4 mb-6">
        <Input
          label="Nome split"
          value={splitName}
          onChange={(e) => setSplitName(e.target.value)}
        />
        <div>
          <label className="text-sm text-text-muted font-medium">
            Giorni di allenamento a settimana
          </label>
          <div className="flex items-center gap-4 mt-2">
            <button
              onClick={() => handleDaysCountChange(trainingDays - 1)}
              className="w-10 h-10 rounded-xl bg-surface-light font-bold text-lg"
            >
              -
            </button>
            <span className="text-2xl font-bold w-8 text-center">{trainingDays}</span>
            <button
              onClick={() => handleDaysCountChange(trainingDays + 1)}
              className="w-10 h-10 rounded-xl bg-surface-light font-bold text-lg"
            >
              +
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {days.map((day) => (
          <Card key={day.id}>
            <div className="flex items-center justify-between mb-3">
              <button
                onClick={() => setDayNameModal({ dayId: day.id, name: day.name })}
                className="flex items-center gap-2"
              >
                <GripVertical className="text-text-muted" size={16} />
                <span className="font-semibold">{day.name}</span>
                <Pencil className="text-text-muted" size={14} />
              </button>
              <span className="text-xs text-text-muted bg-surface-light px-2 py-1 rounded-full">
                Giorno {day.dayNumber}
              </span>
            </div>

            <div className="space-y-2 mb-3">
              {day.exercises.map((ex) => (
                <div
                  key={ex.id}
                  className="flex items-center justify-between bg-surface-light rounded-xl px-3 py-2"
                >
                  <button
                    onClick={() => openEditExercise(day.id, ex)}
                    className="flex-1 text-left"
                  >
                    <p className="font-medium text-sm">{ex.name}</p>
                    <p className="text-xs text-text-muted">
                      {ex.sets} serie × {ex.reps} reps
                    </p>
                  </button>
                  <button
                    onClick={() => deleteExercise(day.id, ex.id)}
                    className="p-1.5 text-danger hover:bg-danger/10 rounded-lg"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            <Button
              variant="ghost"
              size="sm"
              className="w-full"
              onClick={() => openAddExercise(day.id)}
            >
              <Plus size={16} className="mr-1" /> Aggiungi esercizio
            </Button>
          </Card>
        ))}
      </div>

      <Modal
        isOpen={!!exerciseModal}
        onClose={() => setExerciseModal(null)}
        title={exerciseModal?.exercise ? 'Modifica esercizio' : 'Nuovo esercizio'}
      >
        <div className="space-y-3">
          <Input
            label="Nome esercizio"
            placeholder="Es. Panca piana, Squat..."
            value={exerciseName}
            onChange={(e) => setExerciseName(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Serie"
              type="number"
              min="1"
              value={exerciseSets}
              onChange={(e) => setExerciseSets(e.target.value)}
            />
            <Input
              label="Ripetizioni"
              placeholder="8-12"
              value={exerciseReps}
              onChange={(e) => setExerciseReps(e.target.value)}
            />
          </div>
          <Input
            label="Note"
            placeholder="Tecnica, pause..."
            value={exerciseNotes}
            onChange={(e) => setExerciseNotes(e.target.value)}
          />
          <Button onClick={saveExercise} className="w-full" disabled={!exerciseName.trim()}>
            Salva esercizio
          </Button>
        </div>
      </Modal>

      <Modal
        isOpen={!!dayNameModal}
        onClose={() => setDayNameModal(null)}
        title="Nome giorno"
      >
        <div className="space-y-3">
          <Input
            label="Tipo di allenamento"
            placeholder="Es. Spalle, Petto, Gambe..."
            value={dayNameModal?.name ?? ''}
            onChange={(e) =>
              setDayNameModal((prev) =>
                prev ? { ...prev, name: e.target.value } : null
              )
            }
          />
          <div className="flex flex-wrap gap-2">
            {defaultDayNames.map((name) => (
              <button
                key={name}
                onClick={() =>
                  setDayNameModal((prev) => (prev ? { ...prev, name } : null))
                }
                className="px-3 py-1.5 rounded-full bg-surface-light text-sm hover:bg-primary/20 hover:text-primary transition-colors"
              >
                {name}
              </button>
            ))}
          </div>
          <Button onClick={saveDayName} className="w-full">
            Conferma
          </Button>
        </div>
      </Modal>
    </div>
  )
}
