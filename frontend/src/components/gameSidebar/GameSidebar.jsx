import { formatTime } from '../../utils.js'

export default function GameSidebar({ controller }) {
    const isCustomBoard = controller.game?.isCustomBoard
    const boardTitle = controller.game?.boardTitle || 'Classic puzzle'
    const boardMeta = isCustomBoard
        ? controller.game?.boardAuthor
            ? `by @${controller.game.boardAuthor}`
            : 'Custom board'
        : 'Standard Slitherlink board'

    return (
        <aside className="gs-panel-entrance rounded-xl border border-gsborder bg-gssurface p-4">
            <h3 className="border-b border-gsborder pb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-gsmuted">Game</h3>

            <div className="mt-4 rounded-lg border border-gsborder bg-gsbg px-3 py-2.5">
                <p className="text-[9px] uppercase tracking-[0.16em] text-gsmuted">Current puzzle</p>
                <p className="mt-1 truncate font-mono text-sm font-bold leading-tight text-gstext" title={boardTitle}>
                    {boardTitle}
                </p>
                <p className="mt-1 text-[11px] leading-snug text-gsmuted">{boardMeta}</p>
            </div>

            <div className="mt-3 flex items-center gap-2 rounded-lg border border-gsborder bg-gsbg px-3 py-2">
                <div className="flex-1 min-w-0">
                    <p className="text-[9px] uppercase tracking-[0.15em] text-gsmuted">Time</p>
                    <p className="font-mono text-sm font-bold text-gsaccent tabular-nums">{formatTime(controller.totalSec)}</p>
                </div>
                <div className="shrink-0 text-right">
                    <p className="text-[9px] uppercase tracking-[0.15em] text-gsmuted">Moves</p>
                    <p className="font-mono text-sm font-bold text-gsaccent">{controller.moves}</p>
                </div>
            </div>

            <div className="mt-3 rounded-lg border border-gsborder bg-gsbg p-3">
                <p className="text-[10px] uppercase tracking-[0.15em] text-gsmuted">Playing as</p>
                <p className="font-mono text-sm font-bold text-gstext">{controller.activePlayer}</p>
            </div>

            <button
                type="button"
                onClick={controller.openBoardHub}
                className="mt-3 block w-full rounded-lg bg-gradient-to-r from-gsaccent to-gsaccent2 px-4 py-2 text-center font-semibold text-white transition hover:opacity-90"
            >
                Board Hub
            </button>

            {controller.isAuthenticated ? (
                <button
                    type="button"
                    onClick={controller.openProfileModal}
                    className="mt-2 block w-full rounded-lg border border-gsborder2 bg-gssurface2 px-4 py-2 text-center font-semibold text-gsaccent transition hover:bg-[#1f1f38]"
                >
                    Profile
                </button>
            ) : (
                <>
                    <button
                        type="button"
                        onClick={controller.openLoginModal}
                        className="mt-2 block w-full rounded-lg border border-gsborder2 bg-gssurface2 px-4 py-2 text-center font-semibold text-gstext transition hover:bg-[#1f1f38]"
                    >
                        Login
                    </button>
                    <button
                        type="button"
                        onClick={controller.openRegisterModal}
                        className="mt-2 block w-full rounded-lg border border-gsborder2 bg-gssurface2 px-4 py-2 text-center font-semibold text-gstext transition hover:bg-[#1f1f38]"
                    >
                        Register
                    </button>
                </>
            )}
        </aside>
    )
}
