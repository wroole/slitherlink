import { SHARED_FILTERS } from '../constants.js'
import AuthPrompt from './AuthPrompt.jsx'
import BoardList from './BoardList.jsx'
import { visibilityLabel } from '../labels.js'

export default function SharedBoardsView({
    boards,
    busyAction,
    isAuthenticated,
    loading,
    onDelete,
    onEdit,
    onOpenLogin,
    onOpenRegister,
    onPlay,
    onReview,
    onSubmit,
    setSharedFilter,
    sharedFilter,
}) {
    if (!isAuthenticated) {
        return <AuthPrompt onOpenLogin={onOpenLogin} onOpenRegister={onOpenRegister} />
    }

    const emptyMessage = sharedFilter === 'ALL'
        ? 'No shared boards are available yet.'
        : sharedFilter === 'FRIENDS'
            ? 'No friend boards are available yet.'
            : 'No public boards are available yet.'

    return (
        <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-gsmuted">Shared boards</p>
                    <h3 className="mt-1 font-mono text-lg font-bold text-gstext">Choose what to browse</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                    {SHARED_FILTERS.map((filter) => (
                        <button
                            key={filter.value}
                            type="button"
                            onClick={() => setSharedFilter(filter.value)}
                            className={`rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition ${
                                sharedFilter === filter.value
                                    ? 'bg-gradient-to-r from-gsaccent to-gsaccent2 text-white'
                                    : 'border border-gsborder2 bg-gssurface2 text-gsmuted hover:bg-[#1f1f38] hover:text-gstext'
                            }`}
                        >
                            {filter.label}
                        </button>
                    ))}
                </div>
            </div>

            <BoardList
                boards={boards}
                busyAction={busyAction}
                empty={emptyMessage}
                loading={loading}
                onDelete={onDelete}
                onEdit={onEdit}
                onPlay={onPlay}
                onReview={onReview}
                onSubmit={onSubmit}
                subtitle={(board) => `${visibilityLabel(board.visibility).toLowerCase()} board by @${board.authorUsername}`}
            />
        </div>
    )
}
