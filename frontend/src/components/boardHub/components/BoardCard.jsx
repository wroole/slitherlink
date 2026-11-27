import { formatAverageRating } from '../../../utils.js'
import { prettifyLabel, statusTone, visibilityLabel } from '../labels.js'

export default function BoardCard({ board, actions = [], subtitle }) {
    return (
        <article className="rounded-xl border border-gsborder bg-gsbg p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <h4 className="truncate font-mono text-sm font-bold text-gstext">{board.title}</h4>
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] ${statusTone(board.status)}`}>
                            {prettifyLabel(board.status)}
                        </span>
                    </div>
                    <p className="mt-1 text-xs text-gsmuted">
                        {board.rows}x{board.cols}
                        {subtitle ? ` - ${subtitle}` : ''}
                    </p>
                    {board.description ? (
                        <p className="mt-2 text-sm text-gstext/90">{board.description}</p>
                    ) : (
                        <p className="mt-2 text-sm text-gsmuted">No description yet.</p>
                    )}
                    <p className="mt-2 text-xs text-gsmuted">
                        {board.avgRating > 0 ? `Board rating: ${formatAverageRating(board.avgRating)} / 5` : 'No board ratings yet'}
                    </p>
                </div>
                <div className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-gsmuted">
                    {visibilityLabel(board.visibility)}
                </div>
            </div>

            {!!actions.length && (
                <div className="mt-4 flex flex-wrap gap-2">
                    {actions.map((action) => (
                        <button
                            key={action.label}
                            type="button"
                            onClick={action.onClick}
                            disabled={action.disabled}
                            className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                                action.tone === 'primary'
                                    ? 'bg-gradient-to-r from-gsaccent to-gsaccent2 text-white hover:opacity-90'
                                    : action.tone === 'danger'
                                        ? 'border border-rose-500/30 bg-rose-500/10 text-rose-200 hover:bg-rose-500/15'
                                        : 'border border-gsborder2 bg-gssurface2 text-gstext hover:bg-[#1f1f38]'
                            } disabled:cursor-not-allowed disabled:opacity-60`}
                        >
                            {action.label}
                        </button>
                    ))}
                </div>
            )}
        </article>
    )
}
