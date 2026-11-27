import { formatDate, formatDuration } from '../helpers.js'

export default function GameHistory({ games }) {
  if (!games.length) {
    return <p className="mt-4 text-sm text-gsmuted">No games played yet.</p>
  }

  return (
    <div className="mt-4 max-h-[240px] overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-gsborder2">
            <th className="px-2 py-2 text-left text-gsmuted">Date</th>
            <th className="px-2 py-2 text-right text-gsmuted">Points</th>
            <th className="px-2 py-2 text-right text-gsmuted">Time</th>
            <th className="px-2 py-2 text-right text-gsmuted">Moves</th>
          </tr>
        </thead>
        <tbody>
          {games.map((game, index) => (
            <tr key={`${game.playedOn}-${index}`} className="border-b border-gsborder2">
              <td className="px-2 py-2 text-left text-gstext">{formatDate(game.playedOn)}</td>
              <td className="px-2 py-2 text-right font-semibold text-gsaccent">{game.points || 0}</td>
              <td className="px-2 py-2 text-right text-gstext">{formatDuration(game.duration)}</td>
              <td className="px-2 py-2 text-right text-gstext">{game.moveCount || 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
