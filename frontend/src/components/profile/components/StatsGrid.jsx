import { formatDuration } from '../helpers.js'

export default function StatsGrid({ stats }) {
  const items = [
    ['Boards', stats.boardsCreated || 0],
    ['Wins', stats.wins || 0],
    ['Best', stats.bestScore || 0],
    ['Moves', stats.totalMoves || 0],
    ['Time', formatDuration(stats.totalDuration)],
    ['Fastest', formatDuration(stats.fastestDuration)],
  ]

  return (
    <div className="mt-4 grid grid-cols-2 gap-2">
      {items.map(([label, value]) => (
        <div key={label} className="rounded-lg border border-gsborder2 bg-gssurface px-3 py-2">
          <p className="text-[10px] uppercase tracking-[0.14em] text-gsmuted">{label}</p>
          <p className="mt-1 truncate font-mono text-sm font-bold text-gsaccent">{value}</p>
        </div>
      ))}
    </div>
  )
}
