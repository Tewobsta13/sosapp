type FeatureIcon = 'pulse' | 'route' | 'shield'

function Icon({ kind }: { kind: FeatureIcon }) {
  const common =
    'h-5 w-5 text-white/90 drop-shadow-[0_1px_12px_rgba(255,255,255,0.2)]'

  if (kind === 'pulse') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={common} aria-hidden="true">
        <path
          d="M3 12h4l2-6 4 12 2-6h6"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (kind === 'route') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={common} aria-hidden="true">
        <path
          d="M6 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M18 13a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M8.5 10.5c2.5 2 4.5 2 7 0"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" className={common} aria-hidden="true">
      <path
        d="M12 3l7 4v6c0 5-3 8-7 8s-7-3-7-8V7l7-4Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 12l1.8 1.8L15 10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function FeatureCard(props: {
  title: string
  description: string
  icon: FeatureIcon
}) {
  return (
    <div className="group relative overflow-hidden rounded-3xl bg-white/5 p-6 ring-1 ring-white/10 transition hover:bg-white/10">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/10 via-white/0 to-white/0 opacity-0 transition group-hover:opacity-100" />
      <div className="relative">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-tr from-cyan-300/20 via-indigo-300/20 to-fuchsia-300/20 ring-1 ring-white/10">
            <Icon kind={props.icon} />
          </div>
          <div className="text-base font-semibold text-white">{props.title}</div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-slate-300">
          {props.description}
        </p>
      </div>
    </div>
  )
}

