import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import { Layout } from './components/layout/Layout'
import { HomePage } from './pages/HomePage'
import { CalendarPage } from './pages/CalendarPage'
import { SplitPage } from './pages/SplitPage'
import { BodyPage } from './pages/BodyPage'
import { WorkoutPage } from './pages/WorkoutPage'
import { SettingsPage } from './pages/SettingsPage'

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/calendario" element={<CalendarPage />} />
            <Route path="/split" element={<SplitPage />} />
            <Route path="/corpo" element={<BodyPage />} />
            <Route path="/impostazioni" element={<SettingsPage />} />
          </Route>
          <Route path="/allenamento/:dayId" element={<WorkoutPage />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}
