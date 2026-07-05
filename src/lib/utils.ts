import { format, parseISO, isToday, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns'
import { it } from 'date-fns/locale'

export function formatDate(date: Date | string, pattern = 'd MMM yyyy'): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  return format(d, pattern, { locale: it })
}

export function toDateString(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

export function isDateToday(dateStr: string): boolean {
  return isToday(parseISO(dateStr))
}

export function getMonthDays(month: Date): Date[] {
  return eachDayOfInterval({
    start: startOfMonth(month),
    end: endOfMonth(month),
  })
}

export function getCalendarGrid(month: Date): (Date | null)[][] {
  const days = getMonthDays(month)
  const firstDay = days[0].getDay()
  const startPad = firstDay === 0 ? 6 : firstDay - 1
  const grid: (Date | null)[][] = []
  let week: (Date | null)[] = Array(startPad).fill(null)

  for (const day of days) {
    week.push(day)
    if (week.length === 7) {
      grid.push(week)
      week = []
    }
  }
  if (week.length > 0) {
    while (week.length < 7) week.push(null)
    grid.push(week)
  }
  return grid
}

export function nextMonth(month: Date): Date {
  return addMonths(month, 1)
}

export function prevMonth(month: Date): Date {
  return subMonths(month, 1)
}

export { isSameMonth, isSameDay, format, parseISO, it }

export function generateId(): string {
  return crypto.randomUUID()
}

export function getWeekdayNames(): string[] {
  return ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom']
}

export function calculateBMI(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10
}

export function getStreak(entries: { date: string; type: string }[]): number {
  const workoutDates = new Set(
    entries.filter((e) => e.type === 'workout').map((e) => e.date)
  )
  let streak = 0
  const today = new Date()
  for (let i = 0; i < 365; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const dateStr = toDateString(d)
    if (workoutDates.has(dateStr)) {
      streak++
    } else if (i > 0) {
      break
    }
  }
  return streak
}
