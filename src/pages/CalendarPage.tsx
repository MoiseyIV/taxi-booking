import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Page } from '../components/layout/Page'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { Input } from '../components/ui/Input'
import { ChevronLeft, ChevronRight, Dumbbell, Moon, Trash2 } from 'lucide-react'
import {
  getCalendarGrid,
  nextMonth,
  prevMonth,
  toDateString,
  formatDate,
  getWeekdayNames,
  isSameMonth,
} from '../lib/utils'
import { format } from 'date-fns'
import { it } from 'date-fns/locale'
import type { CalendarEntry } from '../types'

export function CalendarPage() {
  const { data, addCalendarEntry, removeCalendarEntry, getCalendarEntry } = useApp()
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [entryType, setEntryType] = useState<'workout' | 'rest' | null>(null)
  const [selectedSplitDayId, setSelectedSplitDayId] = useState<string>('')
  const [customWorkoutName, setCustomWorkoutName] = useState('')
  const [notes, setNotes] = useState('')

  const grid = getCalendarGrid(currentMonth)
  const weekdays = getWeekdayNames()
  const today = toDateString(new Date())

  const openDay = (date: Date) => {
    const dateStr = toDateString(date)
    setSelectedDate(dateStr)
    const existing = getCalendarEntry(dateStr)
    if (existing) {
      setEntryType(existing.type)
      setSelectedSplitDayId(existing.splitDayId ?? '')
      setCustomWorkoutName(existing.workoutName ?? '')
      setNotes(existing.notes ?? '')
    } else {
      setEntryType(null)
      setSelectedSplitDayId('')
      setCustomWorkoutName('')
      setNotes('')
    }
    setModalOpen(true)
  }

  const handleSave = () => {
    if (!selectedDate || !entryType) return

    const entry: CalendarEntry = {
      date: selectedDate,
      type: entryType,
      notes: notes || undefined,
    }

    if (entryType === 'workout') {
      if (selectedSplitDayId) {
        const day = data.split?.days.find((d) => d.id === selectedSplitDayId)
        entry.splitDayId = selectedSplitDayId
        entry.workoutName = day?.name ?? customWorkoutName
      } else {
        entry.workoutName = customWorkoutName || 'Allenamento libero'
      }
    }

    addCalendarEntry(entry)
    setModalOpen(false)
  }

  const handleDelete = () => {
    if (!selectedDate) return
    removeCalendarEntry(selectedDate)
    setModalOpen(false)
  }

  const getDayStatus = (date: Date) => {
    const entry = getCalendarEntry(toDateString(date))
    if (!entry) return null
    return entry.type
  }

  const recentEntries = [...data.calendarEntries]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 10)

  return (
    <Page>
      <h1 className="text-2xl font-bold mb-4">Calendario</h1>

      <Card className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setCurrentMonth(prevMonth(currentMonth))}
            className="p-2 rounded-full hover:bg-surface-light"
          >
            <ChevronLeft size={20} />
          </button>
          <h2 className="font-semibold capitalize">
            {format(currentMonth, 'MMMM yyyy', { locale: it })}
          </h2>
          <button
            onClick={() => setCurrentMonth(nextMonth(currentMonth))}
            className="p-2 rounded-full hover:bg-surface-light"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {weekdays.map((d) => (
            <div key={d} className="text-center text-xs text-text-muted font-medium py-1">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {grid.flat().map((date, i) => {
            if (!date) return <div key={`empty-${i}`} />
            const status = getDayStatus(date)
            const isToday = toDateString(date) === today
            const inMonth = isSameMonth(date, currentMonth)

            return (
              <button
                key={toDateString(date)}
                onClick={() => openDay(date)}
                className={`aspect-square rounded-xl flex flex-col items-center justify-center text-sm transition-all active:scale-95 ${
                  isToday ? 'ring-2 ring-primary' : ''
                } ${inMonth ? '' : 'opacity-30'} ${
                  status === 'workout'
                    ? 'bg-primary/20 text-primary font-semibold'
                    : status === 'rest'
                      ? 'bg-warning/15 text-warning'
                      : 'hover:bg-surface-light'
                }`}
              >
                <span>{date.getDate()}</span>
                {status && (
                  <span className="w-1.5 h-1.5 rounded-full mt-0.5 bg-current" />
                )}
              </button>
            )
          })}
        </div>

        <div className="flex gap-4 mt-4 text-xs text-text-muted justify-center">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-primary/40" /> Allenamento
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-warning/40" /> Riposo
          </span>
        </div>
      </Card>

      <section>
        <h2 className="font-semibold mb-3">Storico recente</h2>
        {recentEntries.length === 0 ? (
          <Card className="text-center py-6 text-text-muted">
            Nessun allenamento registrato
          </Card>
        ) : (
          <div className="space-y-2">
            {recentEntries.map((entry) => (
              <Card
                key={entry.date}
                onClick={() => {
                  setSelectedDate(entry.date)
                  setEntryType(entry.type)
                  setSelectedSplitDayId(entry.splitDayId ?? '')
                  setCustomWorkoutName(entry.workoutName ?? '')
                  setNotes(entry.notes ?? '')
                  setModalOpen(true)
                }}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  {entry.type === 'workout' ? (
                    <Dumbbell className="text-primary" size={18} />
                  ) : (
                    <Moon className="text-warning" size={18} />
                  )}
                  <div>
                    <p className="font-medium">
                      {entry.type === 'workout'
                        ? entry.workoutName ?? 'Allenamento'
                        : 'Riposo'}
                    </p>
                    <p className="text-sm text-text-muted">{formatDate(entry.date)}</p>
                  </div>
                </div>
                {entry.notes && (
                  <p className="text-xs text-text-muted max-w-[120px] truncate">
                    {entry.notes}
                  </p>
                )}
              </Card>
            ))}
          </div>
        )}
      </section>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={selectedDate ? formatDate(selectedDate) : 'Giorno'}
      >
        <div className="space-y-4">
          <div>
            <p className="text-sm text-text-muted mb-2">Cosa hai fatto?</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setEntryType('workout')}
                className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                  entryType === 'workout'
                    ? 'border-primary bg-primary/10'
                    : 'border-surface-light'
                }`}
              >
                <Dumbbell size={24} className={entryType === 'workout' ? 'text-primary' : ''} />
                <span className="font-medium">Allenamento</span>
              </button>
              <button
                onClick={() => setEntryType('rest')}
                className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                  entryType === 'rest'
                    ? 'border-warning bg-warning/10'
                    : 'border-surface-light'
                }`}
              >
                <Moon size={24} className={entryType === 'rest' ? 'text-warning' : ''} />
                <span className="font-medium">Riposo</span>
              </button>
            </div>
          </div>

          {entryType === 'workout' && (
            <>
              {data.split && data.split.days.length > 0 && (
                <div>
                  <p className="text-sm text-text-muted mb-2">Tipo di allenamento</p>
                  <div className="space-y-2">
                    {data.split.days.map((day) => (
                      <button
                        key={day.id}
                        onClick={() => {
                          setSelectedSplitDayId(day.id)
                          setCustomWorkoutName(day.name)
                        }}
                        className={`w-full p-3 rounded-xl text-left transition-all ${
                          selectedSplitDayId === day.id
                            ? 'bg-primary/20 border-2 border-primary'
                            : 'bg-surface-light border-2 border-transparent'
                        }`}
                      >
                        <span className="font-medium">{day.name}</span>
                        <span className="text-sm text-text-muted ml-2">
                          ({day.exercises.length} esercizi)
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <Input
                label="Nome allenamento (opzionale)"
                placeholder="Es. Cardio, Full body..."
                value={customWorkoutName}
                onChange={(e) => {
                  setCustomWorkoutName(e.target.value)
                  setSelectedSplitDayId('')
                }}
              />
            </>
          )}

          <Input
            label="Note (opzionale)"
            placeholder="Come ti sei sentito, osservazioni..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <div className="flex gap-2 pt-2">
            {getCalendarEntry(selectedDate ?? '') && (
              <Button variant="danger" onClick={handleDelete} className="flex-shrink-0">
                <Trash2 size={18} />
              </Button>
            )}
            <Button
              onClick={handleSave}
              disabled={!entryType}
              className="flex-1"
            >
              Salva
            </Button>
          </div>
        </div>
      </Modal>
    </Page>
  )
}
