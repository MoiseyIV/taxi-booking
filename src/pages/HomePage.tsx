import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Page } from '../components/layout/Page'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import {
  Dumbbell,
  Calendar,
  TrendingUp,
  Flame,
  ChevronRight,
  Moon,
  CheckCircle2,
} from 'lucide-react'
import { formatDate, toDateString, getStreak } from '../lib/utils'
import { it } from 'date-fns/locale'
import { format } from 'date-fns'

export function HomePage() {
  const { data, getCalendarEntry } = useApp()
  const navigate = useNavigate()
  const today = toDateString(new Date())
  const todayEntry = getCalendarEntry(today)
  const streak = getStreak(data.calendarEntries)

  const thisWeekWorkouts = data.calendarEntries.filter((e) => {
    const entryDate = new Date(e.date)
    const now = new Date()
    const weekAgo = new Date(now)
    weekAgo.setDate(weekAgo.getDate() - 7)
    return e.type === 'workout' && entryDate >= weekAgo
  }).length

  const latestWeight = data.bodyStats[data.bodyStats.length - 1]

  const greeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Buongiorno'
    if (hour < 18) return 'Buon pomeriggio'
    return 'Buonasera'
  }

  return (
    <Page className="space-y-5">
      <header>
        <p className="text-text-muted text-sm">{format(new Date(), 'EEEE d MMMM', { locale: it })}</p>
        <h1 className="text-2xl font-bold mt-1">
          {greeting()}{data.userName ? `, ${data.userName}` : ''}!
        </h1>
      </header>

      <Card className="bg-gradient-to-br from-primary/20 to-surface border border-primary/30">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-text-muted mb-1">Oggi</p>
            {todayEntry ? (
              todayEntry.type === 'workout' ? (
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="text-primary" size={20} />
                  <span className="font-semibold text-lg">
                    {todayEntry.workoutName ?? 'Allenamento'}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Moon className="text-warning" size={20} />
                  <span className="font-semibold text-lg">Giorno di riposo</span>
                </div>
              )
            ) : (
              <p className="font-semibold text-lg text-text-muted">Non ancora registrato</p>
            )}
          </div>
          <Dumbbell className="text-primary/60" size={32} />
        </div>
        {!todayEntry && (
          <div className="flex gap-2 mt-4">
            <Button size="sm" className="flex-1" onClick={() => navigate('/calendario')}>
              Registra oggi
            </Button>
          </div>
        )}
        {todayEntry?.type === 'workout' && todayEntry.splitDayId && (
          <Button
            size="sm"
            variant="secondary"
            className="mt-3 w-full"
            onClick={() => navigate(`/allenamento/${todayEntry.splitDayId}`)}
          >
            Vai alla scheda
          </Button>
        )}
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Card>
          <div className="flex items-center gap-2 mb-2">
            <Flame className="text-warning" size={18} />
            <span className="text-sm text-text-muted">Serie</span>
          </div>
          <p className="text-2xl font-bold">{streak}</p>
          <p className="text-xs text-text-muted">giorni consecutivi</p>
        </Card>
        <Card>
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="text-primary" size={18} />
            <span className="text-sm text-text-muted">Settimana</span>
          </div>
          <p className="text-2xl font-bold">{thisWeekWorkouts}</p>
          <p className="text-xs text-text-muted">allenamenti</p>
        </Card>
      </div>

      {data.split && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Il tuo split</h2>
            <button
              onClick={() => navigate('/split')}
              className="text-primary text-sm font-medium flex items-center gap-1"
            >
              Gestisci <ChevronRight size={16} />
            </button>
          </div>
          <div className="space-y-2">
            {data.split.days.map((day) => (
              <Card
                key={day.id}
                onClick={() => navigate(`/allenamento/${day.id}`)}
                className="flex items-center justify-between"
              >
                <div>
                  <p className="font-medium">{day.name}</p>
                  <p className="text-sm text-text-muted">
                    {day.exercises.length} esercizi
                  </p>
                </div>
                <ChevronRight className="text-text-muted" size={20} />
              </Card>
            ))}
          </div>
        </section>
      )}

      {!data.split && (
        <Card
          onClick={() => navigate('/split')}
          className="border border-dashed border-surface-light text-center py-8"
        >
          <Dumbbell className="mx-auto text-text-muted mb-2" size={32} />
          <p className="font-medium">Crea il tuo split</p>
          <p className="text-sm text-text-muted mt-1">
            Configura i giorni di allenamento e gli esercizi
          </p>
        </Card>
      )}

      {latestWeight && (
        <Card onClick={() => navigate('/corpo')}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <TrendingUp className="text-primary" size={20} />
              <div>
                <p className="text-sm text-text-muted">Ultimo peso</p>
                <p className="font-bold text-lg">{latestWeight.weight} kg</p>
              </div>
            </div>
            <p className="text-xs text-text-muted">{formatDate(latestWeight.date)}</p>
          </div>
        </Card>
      )}
    </Page>
  )
}
