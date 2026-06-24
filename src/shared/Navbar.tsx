import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nProvider'
import { useTheme } from '../theme/ThemeProvider'

export function Navbar() {
  const { lang, toggleLang, t } = useI18n()
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="relative">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <Link to="/" className="group inline-flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-900/5 ring-1 ring-slate-900/10 dark:bg-white/10 dark:ring-white/15">
            <span className="h-3.5 w-3.5 rounded-full bg-gradient-to-tr from-cyan-300 via-indigo-300 to-fuchsia-300" />
          </span>
          <span className="text-sm font-semibold tracking-wide text-slate-900 dark:text-white">
            SafeCircle AI
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm text-slate-600 dark:text-slate-300 sm:flex">
          <a href="#home" className="hover:text-slate-900 dark:hover:text-white">
            {t('nav.home')}
          </a>
          <a href="#about" className="hover:text-slate-900 dark:hover:text-white">
            {t('nav.about')}
          </a>
          <a
            href="#projects"
            className="hover:text-slate-900 dark:hover:text-white"
          >
            {t('nav.projects')}
          </a>
          <Link to="/admin" className="hover:text-slate-900 dark:hover:text-white">
            Admin
          </Link>
          <a href="#contact" className="hover:text-slate-900 dark:hover:text-white">
            {t('nav.contact')}
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-900/5 text-slate-700 ring-1 ring-slate-900/10 hover:bg-slate-900/10 dark:bg-white/5 dark:text-white dark:ring-white/12 dark:hover:bg-white/10"
            aria-label="Toggle theme"
            title="Toggle theme"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex items-center justify-center rounded-full bg-slate-900/5 px-3 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-900/10 hover:bg-slate-900/10 dark:bg-white/5 dark:text-white dark:ring-white/12 dark:hover:bg-white/10"
            aria-label="Toggle language"
            title="Toggle language"
          >
            {lang === 'en' ? 'EN 🇬🇧' : 'አማ 🇪🇹'}
          </button>
          <Link
            to="/admin"
            className="hidden rounded-full bg-slate-900/5 px-4 py-2 text-sm font-semibold text-slate-900 ring-1 ring-slate-900/10 hover:bg-slate-900/10 dark:bg-white/5 dark:text-white dark:ring-white/12 dark:hover:bg-white/10 sm:inline-flex"
          >
            Admin
          </Link>
          <Link
            to="/sos"
            className="inline-flex items-center justify-center rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500"
          >
            SOS
          </Link>
        </div>
      </div>
    </header>
  )
}

