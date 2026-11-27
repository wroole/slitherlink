import { VISIBILITY_OPTIONS } from '../constants.js'
import AuthPrompt from './AuthPrompt.jsx'
import { prettifyLabel, statusTone } from '../labels.js'

export default function BoardEditorView({
    busyAction,
    editorCells,
    editorCols,
    editorDescription,
    editorGridMetrics,
    editorPublicId,
    editorRows,
    editorStatus,
    editorTitle,
    editorVisibility,
    isAuthenticated,
    onBack,
    onOpenLogin,
    onOpenRegister,
    onReset,
    onSave,
    onSubmit,
    onToggleCell,
    setEditorDescription,
    setEditorTitle,
    setEditorVisibility,
    setRows,
    setCols,
}) {
    if (!isAuthenticated) {
        return <AuthPrompt onOpenLogin={onOpenLogin} onOpenRegister={onOpenRegister} />
    }

    const editorUnlocked = editorStatus === 'SOLVING' || editorStatus === 'APPROVED'
    const editorCanSubmit = editorStatus === 'SOLVING'

    return (
        <div className="grid gap-4 lg:grid-cols-[minmax(260px,300px)_minmax(0,1fr)]">
            <section className="min-w-0 rounded-xl border border-gsborder bg-gsbg p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-[11px] uppercase tracking-[0.18em] text-gsmuted">Board editor</p>
                        <h3 className="mt-2 font-mono text-xl font-bold text-gstext">
                            {editorPublicId ? 'Edit board' : 'Create board'}
                        </h3>
                    </div>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={onBack}
                            className="rounded-lg border border-gsborder2 bg-gssurface2 px-3 py-2 text-xs font-semibold text-gstext transition hover:bg-[#1f1f38]"
                        >
                            Back
                        </button>
                        <button
                            type="button"
                            onClick={onReset}
                            className="rounded-lg border border-gsborder2 bg-gssurface2 px-3 py-2 text-xs font-semibold text-gstext transition hover:bg-[#1f1f38]"
                        >
                            Reset
                        </button>
                    </div>
                </div>

                <label className="mt-4 block text-xs uppercase tracking-[0.12em] text-gsmuted">
                    Title
                    <input
                        type="text"
                        maxLength={80}
                        value={editorTitle}
                        onChange={(event) => setEditorTitle(event.target.value)}
                        className="mt-2 w-full rounded-lg border border-gsborder2 bg-gssurface px-3 py-2 text-sm text-gstext outline-none focus:border-gsaccent"
                        placeholder="Board name"
                    />
                </label>

                <label className="mt-4 block text-xs uppercase tracking-[0.12em] text-gsmuted">
                    Description
                    <textarea
                        rows={3}
                        maxLength={500}
                        value={editorDescription}
                        onChange={(event) => setEditorDescription(event.target.value)}
                        className="mt-2 w-full rounded-lg border border-gsborder2 bg-gssurface px-3 py-2 text-sm text-gstext outline-none focus:border-gsaccent"
                        placeholder="Short note about this board"
                    />
                </label>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <label className="text-xs uppercase tracking-[0.12em] text-gsmuted">
                        Rows
                        <input
                            type="number"
                            min="1"
                            max="15"
                            value={editorRows}
                            onChange={(event) => setRows(event.target.value)}
                            className="mt-2 w-full rounded-lg border border-gsborder2 bg-gssurface px-3 py-2 text-sm text-gstext outline-none focus:border-gsaccent"
                        />
                    </label>

                    <label className="text-xs uppercase tracking-[0.12em] text-gsmuted">
                        Columns
                        <input
                            type="number"
                            min="1"
                            max="15"
                            value={editorCols}
                            onChange={(event) => setCols(event.target.value)}
                            className="mt-2 w-full rounded-lg border border-gsborder2 bg-gssurface px-3 py-2 text-sm text-gstext outline-none focus:border-gsaccent"
                        />
                    </label>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div className="text-xs uppercase tracking-[0.12em] text-gsmuted">
                        Status
                        <div className={`mt-2 inline-flex rounded-full border px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] ${statusTone(editorStatus)}`}>
                            {prettifyLabel(editorStatus)}
                        </div>
                    </div>

                    <label className="text-xs uppercase tracking-[0.12em] text-gsmuted">
                        Visibility
                        <select
                            value={editorVisibility}
                            onChange={(event) => setEditorVisibility(event.target.value)}
                            disabled={!editorUnlocked}
                            className="mt-2 w-full rounded-lg border border-gsborder2 bg-gssurface px-3 py-2 text-sm text-gstext outline-none focus:border-gsaccent disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {VISIBILITY_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>

                <div className="mt-4 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-3 text-xs text-gsmuted">
                    <p>Size can be anything from 1x1 up to 15x15. Changing rows or columns keeps the clues that still fit.</p>
                    <p className="mt-2">
                        Finish your own board once to unlock public visibility and review submission.
                    </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={onSave}
                        disabled={busyAction === (editorPublicId || 'new-board')}
                        className="rounded-lg bg-gradient-to-r from-gsaccent to-gsaccent2 px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {busyAction === (editorPublicId || 'new-board') ? 'Saving...' : editorPublicId ? 'Save changes' : 'Save board'}
                    </button>
                    <button
                        type="button"
                        onClick={() => onSubmit(editorPublicId)}
                        disabled={!editorPublicId || !editorCanSubmit || busyAction === `submit-${editorPublicId}`}
                        className="rounded-lg border border-gsborder2 bg-gssurface2 px-4 py-2 text-sm font-semibold text-gstext transition hover:bg-[#1f1f38] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {busyAction === `submit-${editorPublicId}` ? 'Submitting...' : 'Submit for review'}
                    </button>
                </div>
            </section>

            <section className="min-w-0 rounded-xl border border-gsborder bg-gsbg p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-[11px] uppercase tracking-[0.18em] text-gsmuted">Board grid</p>
                        <h3 className="mt-2 font-mono text-xl font-bold text-gstext">Click cells to cycle clues</h3>
                    </div>
                </div>

                <div className="mt-5 flex justify-center overflow-hidden">
                    <div
                        className="grid w-full rounded-2xl border border-gsborder2 bg-[#0d0d18] p-3"
                        style={{
                            boxSizing: 'border-box',
                            gap: `${editorGridMetrics.gap}px`,
                            gridTemplateColumns: `repeat(${editorCols}, minmax(0, 1fr))`,
                            maxWidth: `${editorGridMetrics.maxWidth}px`,
                        }}
                    >
                        {editorCells.map((row, rowIndex) =>
                            row.map((value, colIndex) => (
                                <button
                                    key={`${rowIndex}-${colIndex}`}
                                    type="button"
                                    onClick={() => onToggleCell(rowIndex, colIndex)}
                                    className={`board-editor-grid-cell flex aspect-square w-full min-w-0 items-center justify-center rounded-lg border font-bold transition ${
                                        value === -1
                                            ? 'border-white/10 bg-white/[0.04] text-gsmuted hover:border-gsaccent/40'
                                            : 'border-gsaccent/25 bg-gsaccent/10 text-gstext hover:bg-gsaccent/15'
                                    }`}
                                >
                                    {value === -1 ? '.' : value}
                                </button>
                            ))
                        )}
                    </div>
                </div>
            </section>
        </div>
    )
}
