import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminDashboardPage } from './pages/AdminDashboardPage'
import { AdminLoginPage } from './pages/AdminLoginPage'
import { LandingPage } from './pages/LandingPage'
import { SosButtonPage } from './pages/SosButtonPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/sos" element={<SosButtonPage />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin" element={<AdminDashboardPage />} />
      <Route path="/dashboard" element={<Navigate to="/admin" replace />} />
      <Route path="/home" element={<Navigate to="/" replace />} />
      <Route
        path="*"
        element={
          <main className="min-h-screen bg-slate-950 text-slate-100 grid place-items-center px-6">
            <div className="text-center">
              <div className="text-sm font-medium text-slate-400">404</div>
              <div className="mt-2 text-2xl font-semibold">Page not found</div>
              <a
                href="/"
                className="mt-6 inline-flex items-center justify-center rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/15 hover:bg-white/15"
              >
                Back to SafeCircle
              </a>
            </div>
          </main>
        }
      />
    </Routes>
  )
}
