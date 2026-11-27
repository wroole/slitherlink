import { rankColorClass } from '../../utils.js'

export default function LeaderboardPanel({ controller }) {
    return (
        <aside className="gs-panel-entrance rounded-xl border border-gsborder bg-gssurface p-4">
            <h3 className="border-b border-gsborder pb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-gsmuted flex items-center justify-between">
                <span>Map Scores</span>
                <span className={`live-dot ${controller.justUpdated ? 'live-dot-active' : ''}`} title="Live" />
            </h3>
            <p className="mt-2 truncate text-[11px] text-gsmuted" title={controller.game?.boardTitle || 'Current board'}>
                {controller.game?.boardTitle || 'Current board'}
            </p>
            <div className="mt-3 flex flex-col gap-2">
                {controller.scores.length === 0 && (
                    <p className="py-3 text-center text-sm text-gsmuted">No scores for this map yet</p>
                )}
                {controller.scores.map((score, index) => (
                    <div key={index} className="flex items-center gap-2 rounded-lg border border-gsborder bg-gsbg px-3 py-2">
                        <span className={`w-5 text-center font-mono text-xs font-bold ${rankColorClass(index)}`}>{index + 1}</span>
                        <span className="flex-1 truncate text-sm font-medium text-gstext">{score.player}</span>
                        <span className="font-mono text-xs font-bold text-gsaccent">{score.points}</span>
                    </div>
                ))}
            </div>
        </aside>
    )
}
