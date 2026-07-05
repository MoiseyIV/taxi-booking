import { useRef, useState } from 'react'
import { useApp } from '../context/AppContext'
import { Page } from '../components/layout/Page'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Download, Upload, Trash2, User, Share2, Info } from 'lucide-react'
import { exportData, importData } from '../lib/storage'

export function SettingsPage() {
  const { data, setUserName, importAppData, resetAppData } = useApp()
  const fileRef = useRef<HTMLInputElement>(null)
  const [confirmReset, setConfirmReset] = useState(false)

  const handleExport = () => {
    const json = exportData(data)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `gymtracker-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const imported = importData(ev.target?.result as string)
        importAppData(imported)
        alert('Dati importati con successo!')
      } catch {
        alert('File non valido')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'GymTracker',
          text: 'Prova GymTracker per tracciare i tuoi allenamenti!',
          url: window.location.origin,
        })
      } catch {
        // user cancelled
      }
    } else {
      await navigator.clipboard.writeText(window.location.origin)
      alert('Link copiato negli appunti!')
    }
  }

  return (
    <Page>
      <h1 className="text-2xl font-bold mb-4">Impostazioni</h1>

      <section className="mb-6">
        <h2 className="font-semibold mb-3 flex items-center gap-2">
          <User size={18} /> Profilo
        </h2>
        <Card>
          <Input
            label="Il tuo nome"
            placeholder="Come ti chiami?"
            value={data.userName}
            onChange={(e) => setUserName(e.target.value)}
          />
        </Card>
      </section>

      <section className="mb-6">
        <h2 className="font-semibold mb-3 flex items-center gap-2">
          <Share2 size={18} /> Condividi
        </h2>
        <Card>
          <p className="text-sm text-text-muted mb-3">
            Condividi l'app con i tuoi amici in palestra. Ognuno avrà i propri dati salvati sul proprio telefono.
          </p>
          <Button variant="secondary" className="w-full" onClick={handleShare}>
            <Share2 size={16} className="mr-2" /> Condividi app
          </Button>
        </Card>
      </section>

      <section className="mb-6">
        <h2 className="font-semibold mb-3 flex items-center gap-2">
          <Download size={18} /> Backup dati
        </h2>
        <Card className="space-y-3">
          <p className="text-sm text-text-muted">
            Esporta i tuoi dati per non perderli, o importa un backup precedente.
          </p>
          <Button variant="secondary" className="w-full" onClick={handleExport}>
            <Download size={16} className="mr-2" /> Esporta dati
          </Button>
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => fileRef.current?.click()}
          >
            <Upload size={16} className="mr-2" /> Importa dati
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={handleImport}
          />
        </Card>
      </section>

      <section className="mb-6">
        <h2 className="font-semibold mb-3 flex items-center gap-2">
          <Info size={18} /> Dati e privacy
        </h2>
        <Card className="space-y-3">
          <p className="text-sm text-text-muted">
            I tuoi dati (split, calendario, peso, carichi) vengono salvati <strong className="text-text">sul tuo iPhone</strong> in modo automatico. Non servono account né internet per usarli.
          </p>
          <p className="text-sm text-text-muted">
            I dati restano finché non cancelli l'app dalla Home, non svuoti i dati di Safari, o non usi "Cancella tutti i dati" qui sotto. Consigliamo un backup periodico con "Esporta dati".
          </p>
        </Card>
      </section>

      <section className="mb-6">
        <h2 className="font-semibold mb-3 flex items-center gap-2">
          <Info size={18} /> Installa su iPhone
        </h2>
        <Card>
          <ol className="text-sm text-text-muted space-y-2 list-decimal list-inside">
            <li>Apri questa pagina in <strong className="text-text">Safari</strong> (non Chrome)</li>
            <li>Tocca il pulsante Condividi (quadrato con freccia)</li>
            <li>Seleziona "Aggiungi a Home"</li>
            <li>Apri l'app <strong className="text-text">dall'icona sulla Home</strong>, non da Safari</li>
          </ol>
          <p className="text-xs text-text-muted mt-3">
            Avviandola dall'icona, la barra del browser viene nascosta e l'app occupa tutto lo schermo.
          </p>
        </Card>
      </section>

      <section>
        <h2 className="font-semibold mb-3 text-danger">Zona pericolosa</h2>
        <Card>
          {!confirmReset ? (
            <Button variant="danger" className="w-full" onClick={() => setConfirmReset(true)}>
              <Trash2 size={16} className="mr-2" /> Cancella tutti i dati
            </Button>
          ) : (
            <div className="space-y-2">
              <p className="text-sm text-danger text-center">
                Sei sicuro? Questa azione è irreversibile.
              </p>
              <div className="flex gap-2">
                <Button variant="ghost" className="flex-1" onClick={() => setConfirmReset(false)}>
                  Annulla
                </Button>
                <Button variant="danger" className="flex-1" onClick={resetAppData}>
                  Conferma
                </Button>
              </div>
            </div>
          )}
        </Card>
      </section>

      <p className="text-center text-xs text-text-muted mt-8">
        GymTracker v1.0 — Fatto per la palestra
      </p>
    </Page>
  )
}
