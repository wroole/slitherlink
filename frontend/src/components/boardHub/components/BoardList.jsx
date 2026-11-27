import BoardCard from './BoardCard.jsx'

export default function BoardList({
    boards,
    busyAction,
    empty,
    loading,
    onDelete,
    onEdit,
    onPlay,
    onReview,
    onSubmit,
    reviewMode = false,
    showOwnerActions = false,
    subtitle,
}) {
    if (loading) {
        return <p className="rounded-xl border border-gsborder bg-gsbg px-4 py-5 text-sm text-gsmuted">Loading boards...</p>
    }

    if (!boards.length) {
        return <p className="rounded-xl border border-gsborder bg-gsbg px-4 py-5 text-sm text-gsmuted">{empty}</p>
    }

    return (
        <div className="space-y-3">
            {boards.map((board) => {
                const actions = [
                    {
                        label: busyAction === board.publicId ? 'Starting...' : 'Play',
                        onClick: () => onPlay(board),
                        tone: 'primary',
                        disabled: busyAction === board.publicId,
                    },
                ]

                if (showOwnerActions) {
                    actions.push({
                        label: 'Edit Board',
                        onClick: () => onEdit(board),
                        tone: 'secondary',
                    })

                    if (board.canSubmit) {
                        actions.push({
                            label: busyAction === `submit-${board.publicId}` ? 'Submitting...' : 'Submit',
                            onClick: () => onSubmit(board.publicId),
                            tone: 'secondary',
                            disabled: busyAction === `submit-${board.publicId}`,
                        })
                    } else if (board.status === 'DRAFT' || board.status === 'REJECTED') {
                        actions.push({
                            label: board.status === 'DRAFT' ? 'Solve your board first' : 'Clear it again',
                            onClick: () => {},
                            tone: 'secondary',
                            disabled: true,
                        })
                    }

                    if (board.canDelete) {
                        actions.push({
                            label: busyAction === `delete-${board.publicId}` ? 'Deleting...' : 'Delete',
                            onClick: () => onDelete(board),
                            tone: 'danger',
                            disabled: busyAction === `delete-${board.publicId}`,
                        })
                    }
                }

                if (reviewMode) {
                    actions.push({
                        label: busyAction === `approve-${board.publicId}` ? 'Approving...' : 'Approve',
                        onClick: () => onReview(board, 'approve'),
                        tone: 'secondary',
                        disabled: busyAction === `approve-${board.publicId}`,
                    })
                    actions.push({
                        label: busyAction === `reject-${board.publicId}` ? 'Rejecting...' : 'Reject',
                        onClick: () => onReview(board, 'reject'),
                        tone: 'danger',
                        disabled: busyAction === `reject-${board.publicId}`,
                    })
                }

                return (
                    <BoardCard
                        key={board.publicId}
                        board={board}
                        subtitle={subtitle ? subtitle(board) : undefined}
                        actions={actions}
                    />
                )
            })}
        </div>
    )
}
