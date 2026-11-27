export default function AuthSwitchPrompt({ actionLabel, onAction, prefix }) {
  return (
    <p className="text-center text-xs text-gsmuted">
      {prefix}{' '}
      <button
        type="button"
        onClick={onAction}
        className="text-gsaccent hover:underline"
      >
        {actionLabel}
      </button>
    </p>
  )
}
