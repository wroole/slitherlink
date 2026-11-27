import { statusLabel } from '../helpers.js'

export default function FriendButton({ status, compact = false, onClick }) {
  if (status === 'SELF') return null
  const actionable = status === 'NONE' || status === 'PENDING_INCOMING' || status === 'ACCEPTED'
  const label = statusLabel(status)

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!actionable}
      className={`shrink-0 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
        status === 'ACCEPTED'
          ? 'border-red-400/35 bg-red-500/10 text-red-200 hover:bg-red-500/18'
          : actionable
          ? 'border-gsaccent/50 bg-gsaccent/10 text-gsaccent hover:bg-gsaccent/20'
          : 'border-gsborder2 bg-gssurface2 text-gsmuted'
      } ${compact ? 'max-w-[92px] truncate' : ''}`}
    >
      {label}
    </button>
  )
}
