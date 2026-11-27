import DifficultyPicker from './DifficultyPicker.jsx'
import GuestAuthActions from './GuestAuthActions.jsx'

export default function QuickStartView({
    checking,
    difficulty,
    initialName,
    locked,
    nameInput,
    onOpenLogin,
    onOpenRegister,
    onQuickStart,
    selectedDifficulty,
    setDifficulty,
    setNameInput,
}) {
    return (
        <div className="grid gap-3">
            <section className="rounded-xl border border-gsborder bg-gsbg p-3">
                <p className="text-[10px] uppercase tracking-[0.18em] text-gsmuted">Quick start</p>
                <h3 className="mt-1.5 font-mono text-lg font-bold text-gstext">Start a standard puzzle</h3>
                <p className="mt-1.5 text-xs text-gsmuted">
                    {locked ? 'Starting as your signed-in account.' : 'Choose a player name and difficulty.'}
                </p>

                <input
                    type="text"
                    maxLength={24}
                    autoComplete="off"
                    autoFocus
                    value={locked ? initialName : nameInput}
                    onChange={(event) => !locked && setNameInput(event.target.value)}
                    onKeyDown={(event) => event.key === 'Enter' && onQuickStart()}
                    placeholder="Your name..."
                    readOnly={locked}
                    className={`mt-3 w-full rounded-lg border border-gsborder2 bg-gssurface px-3 py-1.5 text-center text-sm text-gstext outline-none focus:border-gsaccent ${
                        locked ? 'cursor-not-allowed opacity-80' : ''
                    }`}
                />

                <div className="mt-4">
                    <DifficultyPicker difficulty={difficulty} onSelect={setDifficulty} />
                    <p className={`mt-2 text-[10px] transition-colors ${selectedDifficulty.text}`}>
                        {selectedDifficulty.desc}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onQuickStart}
                    disabled={checking}
                    className={`mt-4 w-full rounded-lg bg-gradient-to-r ${selectedDifficulty.color} px-3 py-1.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60`}
                >
                    {checking ? 'Checking...' : 'Start Game'}
                </button>

                {!locked ? (
                    <GuestAuthActions onOpenLogin={onOpenLogin} onOpenRegister={onOpenRegister} />
                ) : null}
            </section>
        </div>
    )
}
