export default function BoardEdge({ className, state, highlighted, x1, y1, x2, y2, colors, onClick }) {
  const edgeClass = highlighted ? 'edge-stroke edge-stroke-highlight' : 'edge-stroke'

  return (
    <g className={className} onClick={onClick}>
      {state === 'EMPTY' && (
        <line
          className={`hint ${highlighted ? 'edge-stroke-highlight' : ''}`}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={colors.hint}
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0"
          pointerEvents="none"
        />
      )}
      {state === 'LINE' && (
        <line
          className={edgeClass}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={colors.line}
          strokeWidth="4"
          strokeLinecap="round"
          pointerEvents="none"
        />
      )}
      {state === 'BLOCKED' && (
        <line
          className={edgeClass}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={colors.blocked}
          strokeWidth="2"
          strokeDasharray="3,4"
          strokeLinecap="round"
          pointerEvents="none"
        />
      )}
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth="18" />
    </g>
  )
}
