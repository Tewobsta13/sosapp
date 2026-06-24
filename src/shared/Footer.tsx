import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nProvider'

export function Footer() {
  const { t } = useI18n()

  return (
    <footer
      id="contact"
      className="border-t border-slate-900/10 dark:border-white/10"
    >
      <div className="mx-auto w-full max-w-6xl px-6 py-10">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              SafeCircle AI
            </div>
            <p className="mt-2 max-w-sm text-sm text-slate-600 dark:text-slate-300">
              A privacy-first safety assistant that helps people coordinate help,
              stay informed, and act with clarity.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Product
              </div>
              <div className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <a
                  href="#projects"
                  className="block hover:text-slate-900 dark:hover:text-white"
                >
                  {t('nav.projects')}
                </a>
                <Link to="/sos" className="block hover:text-slate-900 dark:hover:text-white">
                  SOS
                </Link>
                <Link to="/admin" className="block hover:text-slate-900 dark:hover:text-white">
                  Admin console
                </Link>
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Company
              </div>
              <div className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <a href="#about" className="block hover:text-slate-900 dark:hover:text-white">
                  {t('nav.about')}
                </a>
                <a href="#contact" className="block hover:text-slate-900 dark:hover:text-white">
                  {t('nav.contact')}
                </a>
                <a href="#" className="block hover:text-slate-900 dark:hover:text-white">
                  Terms
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-slate-900/10 pt-6 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <div>© {new Date().getFullYear()} SafeCircle AI. All rights reserved.</div>
          <div className="text-slate-400 dark:text-slate-500">
            Built for hackathons. Designed for trust.
          </div>
        </div>
      </div>
    </footer>
  )
}

