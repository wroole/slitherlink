export default function ThemeOption({ theme, active, onClick }) {
  const colors = theme.colors || {}

  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg border p-3 text-left transition ${
        active ? 'border-gsaccent bg-gsaccent/10' : 'border-gsborder2 bg-gssurface hover:border-gsaccent'
      }`}
    >
      <span className="flex items-center justify-between gap-3">
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-gstext">{theme.name}</span>
          <span className="block truncate text-xs text-gsmuted">{theme.description}</span>
        </span>
        <span className="flex shrink-0 overflow-hidden rounded-md border border-gsborder2">
          {[colors.boardBg, colors.cell, colors.line, colors.dot].map((color, index) => (
            <span key={`${theme.id}-${index}`} className="h-7 w-5" style={{ backgroundColor: color }} />
          ))}
        </span>
      </span>
    </button>
  )
}
