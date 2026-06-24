import { Link } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import { getBrief, getHealth, type BriefResponse } from '../lib/api'
import { useI18n } from '../i18n/I18nProvider'
import { Footer } from '../shared/Footer'
import { Navbar } from '../shared/Navbar'
import { FeatureCard } from '../shared/FeatureCard'
function riskLabel(level: BriefResponse['riskLevel']) {
  if (level === 'medium') return 'Medium risk'
  if (level === 'high') return 'High risk'
  return 'Low risk'
}

function riskBadgeClass(level: BriefResponse['riskLevel']) {
  if (level === 'medium')
    return 'bg-amber-500/10 text-amber-200 ring-amber-500/20'
  if (level === 'high') return 'bg-rose-500/10 text-rose-200 ring-rose-500/20'
  return 'bg-emerald-500/10 text-emerald-200 ring-emerald-500/20'
}

export function LandingPage() {
  const { t } = useI18n()
  const [brief, setBrief] = useState<BriefResponse | null>(null)
  const [apiOk, setApiOk] = useState<boolean | null>(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        await getHealth()
        if (!cancelled) setApiOk(true)
        const b = await getBrief()
        if (!cancelled) setBrief(b)
      } catch {
        if (!cancelled) {
          setApiOk(false)
          setBrief(null)
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const briefOrFallback = useMemo(
    () =>
      brief ?? {
        riskLevel: 'low' as const,
        headline: 'Live safety brief',
        nextStep:
          'Share your location with a trusted contact and check-in in 15 minutes.',
        contextSignals: 12,
        confidence: 'high',
      },
    [brief],
  )

  return (
    <div
      id="home"
      className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-24 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-gradient-to-r from-fuchsia-500/20 via-indigo-500/20 to-cyan-400/20 blur-3xl dark:from-fuchsia-500/20 dark:via-indigo-500/20 dark:to-cyan-400/20" />
        <div className="absolute bottom-[-140px] right-[-220px] h-[520px] w-[520px] rounded-full bg-gradient-to-tr from-emerald-500/10 via-cyan-400/10 to-indigo-400/10 blur-3xl dark:from-emerald-500/10 dark:via-cyan-400/10 dark:to-indigo-400/10" />
      </div>

      <Navbar />

      <main className="relative mx-auto w-full max-w-6xl px-6">
        <section className="pt-16 pb-14 sm:pt-24 sm:pb-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-2 rounded-full bg-slate-900/5 px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-900/10 dark:bg-white/5 dark:text-slate-200 dark:ring-white/10">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Safer communities, powered by AI
                </div>
                {apiOk === true ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-700 ring-1 ring-cyan-500/20 dark:text-cyan-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
                    API online
                  </span>
                ) : apiOk === false ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-500/20 dark:text-rose-200">
                    API offline — start backend (port 3001)
                  </span>
                ) : null}
              </div>

              <h1 className="mt-6 text-balance text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
                SafeCircle AI helps people{' '}
                <span className="bg-gradient-to-r from-cyan-300 via-indigo-300 to-fuchsia-300 bg-clip-text text-transparent">
                  spot risk early
                </span>{' '}
                and act fast.
              </h1>

              <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                {t('home.subtitle')}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  to="/sos"
                  className="inline-flex items-center justify-center rounded-full bg-red-600 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-red-900/40 hover:bg-red-500"
                >
                  Emergency SOS
                </Link>
                <a
                  href="#projects"
                  className="inline-flex items-center justify-center rounded-full bg-slate-900/5 px-6 py-3 text-sm font-semibold text-slate-900 ring-1 ring-slate-900/10 hover:bg-slate-900/10 dark:bg-white/5 dark:text-white dark:ring-white/12 dark:hover:bg-white/10"
                >
                  {t('cta.viewProjects')}
                </a>
              </div>

              <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-xs text-slate-500 dark:text-slate-400">
                <div className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-300/80" />
                  Real-time guidance
                </div>
                <div className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-300/80" />
                  Human-in-the-loop
                </div>
                <div className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-fuchsia-300/80" />
                  Privacy-first design
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-3xl bg-slate-900/5 p-6 ring-1 ring-slate-900/10 dark:bg-white/5 dark:ring-white/10">
                <div className="absolute inset-0 bg-gradient-to-br from-slate-900/5 via-transparent to-transparent dark:from-white/10" />
                <div className="relative space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {briefOrFallback.headline}
                    </div>
                    <div
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${riskBadgeClass(briefOrFallback.riskLevel)}`}
                    >
                      {riskLabel(briefOrFallback.riskLevel)}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/60 p-4 ring-1 ring-slate-900/10 dark:bg-slate-950/40 dark:ring-white/10">
                    <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Suggested next step
                    </div>
                    <div className="mt-2 text-sm text-slate-900 dark:text-slate-100">
                      {briefOrFallback.nextStep}
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        className="rounded-full bg-slate-900/5 px-3 py-1.5 text-xs font-semibold text-slate-900 ring-1 ring-slate-900/10 hover:bg-slate-900/10 dark:bg-white/10 dark:text-white dark:ring-white/12 dark:hover:bg-white/15"
                      >
                        Send check-in
                      </button>
                      <button
                        type="button"
                        className="rounded-full bg-slate-900/5 px-3 py-1.5 text-xs font-semibold text-slate-900 ring-1 ring-slate-900/10 hover:bg-slate-900/10 dark:bg-white/5 dark:text-white dark:ring-white/10 dark:hover:bg-white/10"
                      >
                        View plan
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl bg-slate-900/5 p-4 ring-1 ring-slate-900/10 dark:bg-white/5 dark:ring-white/10">
                      <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Context signals
                      </div>
                      <div className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {briefOrFallback.contextSignals} inputs
                      </div>
                      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Location, time, contacts
                      </div>
                    </div>
                    <div className="rounded-2xl bg-slate-900/5 p-4 ring-1 ring-slate-900/10 dark:bg-white/5 dark:ring-white/10">
                      <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Confidence
                      </div>
                      <div className="mt-2 text-sm font-semibold capitalize text-slate-900 dark:text-slate-100">
                        {briefOrFallback.confidence}
                      </div>
                      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Explainable reasons
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                {brief
                  ? 'Brief loaded from the SafeCircle API.'
                  : 'Showing demo copy until the API is available.'}
              </p>
            </div>
          </div>
        </section>

        <section id="projects" className="pb-16 sm:pb-24">
          <div className="flex items-end justify-between gap-6">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Built for fast, calm decisions
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300 sm:text-base">
                Safety workflows that feel like a teammate: clear, actionable,
                and respectful of privacy.
              </p>
            </div>
            <Link
              to="/admin"
              className="hidden rounded-full bg-slate-900/5 px-5 py-2 text-sm font-semibold text-slate-900 ring-1 ring-slate-900/10 hover:bg-slate-900/10 dark:bg-white/5 dark:text-white dark:ring-white/12 dark:hover:bg-white/10 sm:inline-flex"
            >
              Admin console
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <FeatureCard
              title="Risk-aware alerts"
              description="Turn messy signals into focused alerts with context, confidence, and an explanation you can trust."
              icon="pulse"
            />
            <FeatureCard
              title="Guided action plans"
              description="One-tap check-ins, templated messages, and escalation playbooks — always the right next step."
              icon="route"
            />
            <FeatureCard
              title="Privacy-first by default"
              description="Local-first UI with explicit sharing. You stay in control of what’s stored and who can see it."
              icon="shield"
            />
          </div>

          <div className="mt-12 rounded-3xl bg-gradient-to-r from-slate-900/5 via-slate-900/2 to-slate-900/5 p-6 ring-1 ring-slate-900/10 dark:from-white/10 dark:via-white/5 dark:to-white/10 dark:ring-white/10 sm:p-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  {t('cta.contactMe')}
                </div>
                <div className="mt-2 max-w-xl text-sm text-slate-600 dark:text-slate-200/90">
                  {t('about.subtitle')}
                </div>
              </div>
              <a
                href="#contact"
                className="inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-500"
              >
                {t('contact.sendMessage')}
              </a>
            </div>
          </div>
        </section>

        <section id="about" className="pb-16 sm:pb-24">
          <div className="rounded-3xl bg-slate-900/5 p-8 ring-1 ring-slate-900/10 dark:bg-white/5 dark:ring-white/10 sm:p-10">
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {t('nav.about')}
            </div>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              {t('about.subtitle')}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#projects"
                className="inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-500"
              >
                {t('cta.viewProjects')}
              </a>
              <a
                href="#contact"
                className="inline-flex items-center justify-center rounded-full bg-slate-900/5 px-6 py-3 text-sm font-semibold text-slate-900 ring-1 ring-slate-900/10 hover:bg-slate-900/10 dark:bg-white/5 dark:text-white dark:ring-white/12 dark:hover:bg-white/10"
              >
                {t('cta.contactMe')}
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
