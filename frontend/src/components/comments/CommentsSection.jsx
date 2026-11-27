import { useState } from 'react'

const COMMENTS_PAGE_SIZE = 50

function statusLabel(verified) {
    return verified ? 'Signed in' : 'Guest'
}

function statusClasses(verified) {
    return verified
        ? 'border-sky-500/30 bg-sky-500/10 text-sky-200'
        : 'border-white/10 bg-white/[0.04] text-slate-300'
}

export default function CommentsSection({ controller }) {
    const [visibleCommentCount, setVisibleCommentCount] = useState(COMMENTS_PAGE_SIZE)
    const visibleComments = controller.comments.slice(0, visibleCommentCount)
    const hasMoreComments = visibleCommentCount < controller.comments.length

    return (
        <section className="gs-panel-entrance w-full rounded-xl border border-gsborder bg-gssurface p-5">
            <h3 className="border-b border-gsborder pb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-gsmuted flex items-center justify-between">
                <span>Comments</span>
                <span className={`live-dot ${controller.justUpdated ? 'live-dot-active' : ''}`} title="Live" />
            </h3>

            <form onSubmit={controller.handleSendComment} className="mt-4 flex gap-2">
                <input
                    type="text"
                    value={controller.commentInput}
                    onChange={(event) => controller.setCommentInput(event.target.value)}
                    required
                    placeholder="Write a comment..."
                    className="w-full rounded-lg border border-gsborder2 bg-gsbg px-3 py-2 text-sm text-gstext outline-none focus:border-gsaccent"
                />
                <button
                    type="submit"
                    className="rounded-lg bg-gradient-to-r from-gsaccent to-gsaccent2 px-4 py-2 font-semibold text-white transition hover:opacity-90"
                >
                    Send
                </button>
            </form>

            {!controller.isAuthenticated ? (
                <p className="mt-2 text-[11px] text-gsmuted">
                    You are posting as a guest right now.
                </p>
            ) : null}

            <div className="ai-scroll mt-4 max-h-[420px] space-y-2 overflow-y-auto pr-1">
                {controller.comments.length === 0 && (
                    <p className="py-3 text-center text-sm text-gsmuted">No comments yet</p>
                )}
                {visibleComments.map((comment, index) => (
                    <article key={index} className="rounded-xl border border-gsborder bg-gsbg px-3 py-3 text-sm">
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="truncate text-xs font-semibold text-gsaccent">
                                        {comment.player || 'Anonymous'}
                                    </span>
                                    <span
                                        title={comment.verified ? 'Posted from a signed-in account' : 'Posted without signing in'}
                                        className={`rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] ${statusClasses(comment.verified)}`}
                                    >
                                        {statusLabel(comment.verified)}
                                    </span>
                                </div>
                            </div>
                            <span className="shrink-0 text-[11px] text-gsmuted">{comment.commentedOn}</span>
                        </div>
                        <p className="mt-2 break-words leading-6 text-gstext">{comment.comment}</p>
                    </article>
                ))}
            </div>

            {hasMoreComments && (
                <button
                    type="button"
                    onClick={() => setVisibleCommentCount((count) => count + COMMENTS_PAGE_SIZE)}
                    className="mt-3 w-full rounded-lg border border-gsborder2 bg-gsbg px-3 py-2 text-sm font-semibold text-gstext transition hover:border-gsaccent hover:text-gsaccent"
                >
                    Show more
                </button>
            )}
        </section>
    )
}
