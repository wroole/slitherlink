export default function BoardHubShell({
    activeView,
    children,
    error,
    isAuthenticated,
    isEditor,
    onClose,
    onCreateBoard,
    setActiveView,
    tabs,
}) {
    const modalMaxWidth = isEditor ? '1180px' : '550px'

    return (
        <div
            className={`gs-hub-shell relative flex flex-col overflow-hidden rounded-[20px] border border-gsborder2 bg-gssurface text-left shadow-[0_24px_48px_rgba(0,0,0,0.35)] ${
                isEditor ? 'max-h-[88vh] w-[94vw]' : 'max-h-[80vh] w-[92vw]'
            }`}
            style={{ maxWidth: modalMaxWidth }}
        >
            <button
                type="button"
                onClick={onClose}
                className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full text-[0px] leading-none text-gstext transition after:content-['x'] after:text-2xl hover:bg-gssurface2 hover:text-gsaccent"
                aria-label="Close board hub"
            >
                x
            </button>

            <div className="border-b border-gsborder px-5 py-4">
                <div className="flex flex-wrap items-end gap-3">
                    <div>
                        <p className="text-[9px] uppercase tracking-[0.2em] text-gsmuted">Board setup</p>
                        <h2 className="mt-2 font-mono text-lg font-bold tracking-[0.18em] text-gstext">BOARD HUB</h2>
                    </div>
                    {isEditor ? (
                        <p className="pb-1 text-sm text-gsmuted">
                            Edit a board, change its size and save it back to your library.
                        </p>
                    ) : null}
                </div>

                <div className="mt-3 flex flex-nowrap gap-1.5 overflow-x-auto">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveView(tab.id)}
                            className={`rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition ${
                                activeView === tab.id
                                    ? 'bg-gradient-to-r from-gsaccent to-gsaccent2 text-white shadow-[0_10px_20px_rgba(124,92,252,0.24)]'
                                    : 'border border-gsborder2 bg-gssurface2 text-gsmuted hover:bg-[#1f1f38] hover:text-gstext'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                    {isEditor ? (
                        <span className="rounded-full border border-gsaccent/25 bg-gsaccent/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-gsaccent">
                            Editor
                        </span>
                    ) : null}
                </div>
            </div>

            <div className="ai-scroll flex-1 overflow-y-auto px-5 py-4">
                {error ? (
                    <p className="mb-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</p>
                ) : null}

                {activeView === 'mine' && isAuthenticated ? (
                    <div className="mb-4 flex justify-end">
                        <button
                            type="button"
                            onClick={onCreateBoard}
                            className="rounded-lg border border-gsborder2 bg-gssurface2 px-4 py-2 text-sm font-semibold text-gstext transition hover:bg-[#1f1f38]"
                        >
                            Create board
                        </button>
                    </div>
                ) : null}

                {children}
            </div>
        </div>
    )
}
