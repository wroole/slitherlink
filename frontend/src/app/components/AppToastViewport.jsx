function toneClasses(variant) {
  switch (variant) {
    case 'success':
      return 'border-emerald-400/30 bg-[linear-gradient(135deg,rgba(16,185,129,0.18),rgba(5,150,105,0.08))] text-emerald-100'
    case 'warning':
      return 'border-amber-400/30 bg-[linear-gradient(135deg,rgba(245,158,11,0.18),rgba(217,119,6,0.08))] text-amber-50'
    case 'info':
      return 'border-sky-400/30 bg-[linear-gradient(135deg,rgba(14,165,233,0.18),rgba(2,132,199,0.08))] text-sky-50'
    default:
      return 'border-red-400/30 bg-[linear-gradient(135deg,rgba(239,68,68,0.18),rgba(185,28,28,0.08))] text-red-50'
  }
}

function accentClasses(variant) {
  switch (variant) {
    case 'success':
      return 'from-emerald-300/80 via-emerald-400/50 to-transparent'
    case 'warning':
      return 'from-amber-200/80 via-amber-400/50 to-transparent'
    case 'info':
      return 'from-sky-200/80 via-sky-400/50 to-transparent'
    default:
      return 'from-red-200/80 via-red-400/50 to-transparent'
  }
}

export default function AppToastViewport({ toasts, onDismiss }) {
  if (!toasts.length) {
    return null
  }

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[1200] flex w-[min(92vw,360px)] flex-col gap-3">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`gs-toast pointer-events-auto relative overflow-hidden rounded-2xl border shadow-[0_20px_40px_rgba(0,0,0,0.32)] backdrop-blur-xl ${toneClasses(toast.variant)} ${
            toast.closing ? 'gs-toast-exit' : 'gs-toast-enter'
          }`}
        >
          <div className="flex items-start gap-3 px-4 py-3">
            <div className={`gs-toast-orb mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${toast.variant === 'success' ? 'bg-emerald-300' : toast.variant === 'warning' ? 'bg-amber-300' : toast.variant === 'info' ? 'bg-sky-300' : 'bg-red-300'}`} />
            <div className="min-w-0 flex-1">
              {toast.title ? <p className="text-sm font-semibold tracking-[0.01em]">{toast.title}</p> : null}
              <p className={`text-sm leading-5 ${toast.title ? 'mt-1 opacity-90' : ''}`}>{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-base leading-none text-current/80 transition hover:bg-white/10 hover:text-current"
              aria-label="Dismiss notification"
            >
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div className="gs-toast-progress absolute inset-x-0 bottom-0 h-[3px] bg-white/12">
            <div
              className={`h-full w-full origin-left bg-gradient-to-r ${accentClasses(toast.variant)}`}
              style={{ animationDuration: `${toast.duration || 4200}ms` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
