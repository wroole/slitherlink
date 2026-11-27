import RatingStars from './components/RatingStars.jsx'
import useWinRating from './hooks/useWinRating.js'

export default function WinModal({ moves, avgRating, boardTitle, canRateBoard, player, onNewGame, onKeepLooking, onRated, onToast }) {
  const {
    handleRating,
    hovered,
    info,
    locked,
    selected,
    setHovered,
  } = useWinRating({ avgRating, canRateBoard, player, onRated, onToast })

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-[#080810d1] backdrop-blur-sm">
      <div className="w-[360px] rounded-[20px] border border-gsborder2 bg-gssurface p-8 text-center shadow-[0_24px_48px_rgba(0,0,0,0.35)]">
        <div className="mb-2 text-3xl text-gsgold">{'\u2726'}</div>
        <h2 className="font-mono text-2xl font-bold tracking-[0.3em] bg-gradient-to-r from-[#a78bfa] to-[#34d399] bg-clip-text text-transparent">
          SOLVED!
        </h2>
        <p className="mt-2 text-sm text-gsmuted">
          Score saved for {player} {'\u2022'} Moves: {moves}
        </p>

        {canRateBoard ? (
          <div className="mt-4 rounded-lg border border-gsborder bg-gsbg p-4">
            <p className="mb-1 text-[11px] uppercase tracking-[0.2em] text-gsmuted">Rate this board</p>
            <p className="text-sm text-gstext">{boardTitle || 'Custom board'}</p>
            <RatingStars
              hovered={hovered}
              locked={locked}
              onHover={setHovered}
              onRate={handleRating}
              selected={selected}
            />
            <p className="mt-2 font-mono text-xs text-gsmuted">{info}</p>
          </div>
        ) : null}

        <button
          type="button"
          onClick={onNewGame}
          className="mt-4 w-full rounded-lg bg-gradient-to-r from-gsaccent to-gsaccent2 px-4 py-2 font-semibold text-white transition hover:opacity-90"
        >
          Board Hub
        </button>
        <button
          type="button"
          onClick={onKeepLooking}
          className="mt-2 w-full rounded-lg border border-gsborder2 bg-gssurface2 px-4 py-2 font-semibold text-gstext transition hover:bg-[#1f1f38]"
        >
          Keep Looking
        </button>
      </div>
    </div>
  )
}
