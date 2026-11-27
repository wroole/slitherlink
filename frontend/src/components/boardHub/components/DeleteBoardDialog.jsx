export default function DeleteBoardDialog({ board, busyAction, onCancel, onConfirm }) {
    if (!board) {
        return null
    }

    return (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-[#080810bf] px-4 backdrop-blur-sm">
            <div className="w-full max-w-[380px] rounded-2xl border border-gsborder2 bg-gssurface p-5 text-left shadow-[0_24px_48px_rgba(0,0,0,0.42)]">
                <p className="text-[10px] uppercase tracking-[0.18em] text-rose-200">Delete board</p>
                <h3 className="mt-2 font-mono text-lg font-bold text-gstext">
                    {board.title || 'Untitled board'}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-gsmuted">
                    This board will be removed from your library. This action cannot be undone.
                </p>

                <div className="mt-5 flex flex-wrap justify-end gap-2">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={busyAction === `delete-${board.publicId}`}
                        className="rounded-lg border border-gsborder2 bg-gssurface2 px-4 py-2 text-sm font-semibold text-gstext transition hover:bg-[#1f1f38] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={busyAction === `delete-${board.publicId}`}
                        className="rounded-lg border border-rose-500/30 bg-rose-500/15 px-4 py-2 text-sm font-semibold text-rose-100 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {busyAction === `delete-${board.publicId}` ? 'Deleting...' : 'Delete board'}
                    </button>
                </div>
            </div>
        </div>
    )
}
