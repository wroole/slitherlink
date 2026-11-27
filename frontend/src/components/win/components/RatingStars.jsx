export default function RatingStars({ hovered, locked, onHover, onRate, selected }) {
  return (
    <div className="flex justify-center gap-1">
      {[1, 2, 3, 4, 5].map((value) => (
        <button
          key={value}
          type="button"
          onMouseEnter={() => onHover(value)}
          onMouseLeave={() => onHover(0)}
          onClick={() => onRate(value)}
          disabled={locked}
          className={`text-2xl transition ${
            value <= (hovered || selected) ? 'text-gsgold' : 'text-gsborder2'
          } ${locked ? 'cursor-default' : 'hover:scale-110'}`}
        >
          {'\u2605'}
        </button>
      ))}
    </div>
  )
}
