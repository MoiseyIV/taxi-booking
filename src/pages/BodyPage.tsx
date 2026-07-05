import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Page } from '../components/layout/Page'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { Input } from '../components/ui/Input'
import { Plus, Trash2, Trophy, TrendingUp, Ruler, Weight } from 'lucide-react'
import { formatDate, calculateBMI } from '../lib/utils'

export function BodyPage() {
  const { data, setHeight, addBodyStat, removeBodyStat } = useApp()
  const [weightModal, setWeightModal] = useState(false)
  const [heightModal, setHeightModal] = useState(false)
  const [newWeight, setNewWeight] = useState('')
  const [newHeight, setNewHeight] = useState(data.height?.toString() ?? '')

  const latestWeight = data.bodyStats[data.bodyStats.length - 1]
  const previousWeight = data.bodyStats[data.bodyStats.length - 2]
  const weightDiff = latestWeight && previousWeight
    ? Math.round((latestWeight.weight - previousWeight.weight) * 10) / 10
    : null

  const bmi = data.height && latestWeight
    ? calculateBMI(latestWeight.weight, data.height)
    : null

  const sortedPRs = [...data.exercisePRs].sort((a, b) => b.weight - a.weight)

  const handleAddWeight = () => {
    const w = parseFloat(newWeight)
    if (w > 0) {
      addBodyStat(w)
      setNewWeight('')
      setWeightModal(false)
    }
  }

  const handleSetHeight = () => {
    const h = parseFloat(newHeight)
    if (h > 0) {
      setHeight(h)
      setHeightModal(false)
    }
  }

  const getBMILabel = (bmi: number) => {
    if (bmi < 18.5) return 'Sottopeso'
    if (bmi < 25) return 'Normale'
    if (bmi < 30) return 'Sovrappeso'
    return 'Obeso'
  }

  return (
    <Page>
      <h1 className="text-2xl font-bold mb-4">Il mio corpo</h1>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <Card onClick={() => setWeightModal(true)} className="text-center">
          <Weight className="mx-auto text-primary mb-2" size={24} />
          <p className="text-sm text-text-muted">Peso</p>
          <p className="text-2xl font-bold">
            {latestWeight ? `${latestWeight.weight}` : '—'}
            <span className="text-sm font-normal text-text-muted"> kg</span>
          </p>
          {weightDiff !== null && (
            <p className={`text-xs mt-1 ${weightDiff > 0 ? 'text-warning' : weightDiff < 0 ? 'text-primary' : 'text-text-muted'}`}>
              {weightDiff > 0 ? '+' : ''}{weightDiff} kg
            </p>
          )}
        </Card>

        <Card onClick={() => setHeightModal(true)} className="text-center">
          <Ruler className="mx-auto text-primary mb-2" size={24} />
          <p className="text-sm text-text-muted">Altezza</p>
          <p className="text-2xl font-bold">
            {data.height ?? '—'}
            <span className="text-sm font-normal text-text-muted"> cm</span>
          </p>
        </Card>
      </div>

      {bmi && (
        <Card className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-muted">BMI</p>
              <p className="text-xl font-bold">{bmi}</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-primary/20 text-primary text-sm font-medium">
              {getBMILabel(bmi)}
            </span>
          </div>
        </Card>
      )}

      <section className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold flex items-center gap-2">
            <TrendingUp size={18} className="text-primary" />
            Storico peso
          </h2>
          <Button size="sm" variant="ghost" onClick={() => setWeightModal(true)}>
            <Plus size={16} />
          </Button>
        </div>

        {data.bodyStats.length === 0 ? (
          <Card className="text-center py-6 text-text-muted">
            Nessun dato registrato
          </Card>
        ) : (
          <div className="space-y-2">
            {[...data.bodyStats].reverse().slice(0, 10).map((stat) => (
              <Card key={stat.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium">{stat.weight} kg</p>
                  <p className="text-sm text-text-muted">{formatDate(stat.date)}</p>
                </div>
                <button
                  onClick={() => removeBodyStat(stat.id)}
                  className="p-2 text-danger hover:bg-danger/10 rounded-lg"
                >
                  <Trash2 size={16} />
                </button>
              </Card>
            ))}
          </div>
        )}

        {data.bodyStats.length >= 2 && (
          <Card className="mt-3">
            <div className="flex items-end justify-between h-24 gap-1">
              {data.bodyStats.slice(-14).map((stat) => {
                const max = Math.max(...data.bodyStats.map((s) => s.weight))
                const min = Math.min(...data.bodyStats.map((s) => s.weight))
                const range = max - min || 1
                const height = ((stat.weight - min) / range) * 80 + 20
                return (
                  <div key={stat.id} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className="w-full bg-primary/60 rounded-t-md transition-all"
                      style={{ height: `${height}%` }}
                    />
                    <span className="text-[8px] text-text-muted">
                      {stat.date.slice(8)}
                    </span>
                  </div>
                )
              })}
            </div>
          </Card>
        )}
      </section>

      <section>
        <h2 className="font-semibold flex items-center gap-2 mb-3">
          <Trophy size={18} className="text-warning" />
          Record personali (carichi)
        </h2>

        {sortedPRs.length === 0 ? (
          <Card className="text-center py-6 text-text-muted">
            Completa un allenamento per registrare i tuoi PR
          </Card>
        ) : (
          <div className="space-y-2">
            {sortedPRs.map((pr) => (
              <Card key={pr.id} className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{pr.exerciseName}</p>
                  <p className="text-sm text-text-muted">{formatDate(pr.date)}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg text-primary">{pr.weight} kg</p>
                  <p className="text-xs text-text-muted">× {pr.reps} reps</p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <Modal isOpen={weightModal} onClose={() => setWeightModal(false)} title="Registra peso">
        <div className="space-y-3">
          <Input
            label="Peso (kg)"
            type="number"
            inputMode="decimal"
            step="0.1"
            placeholder="Es. 75.5"
            value={newWeight}
            onChange={(e) => setNewWeight(e.target.value)}
          />
          <Button onClick={handleAddWeight} className="w-full" disabled={!newWeight}>
            Salva
          </Button>
        </div>
      </Modal>

      <Modal isOpen={heightModal} onClose={() => setHeightModal(false)} title="Altezza">
        <div className="space-y-3">
          <Input
            label="Altezza (cm)"
            type="number"
            inputMode="numeric"
            placeholder="Es. 175"
            value={newHeight}
            onChange={(e) => setNewHeight(e.target.value)}
          />
          <Button onClick={handleSetHeight} className="w-full" disabled={!newHeight}>
            Salva
          </Button>
        </div>
      </Modal>
    </Page>
  )
}
