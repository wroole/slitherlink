import { useEffect, useMemo, useRef, useState } from 'react'
import BoardCellBackgrounds from './components/BoardCellBackgrounds.jsx'
import BoardDots from './components/BoardDots.jsx'
import BoardHorizontalEdges from './components/BoardHorizontalEdges.jsx'
import BoardValues from './components/BoardValues.jsx'
import BoardVerticalEdges from './components/BoardVerticalEdges.jsx'
import { CELL_SIZE, DEFAULT_COLORS, OFFSET } from './constants.js'
import useBoardMove from './hooks/useBoardMove.js'

function collectChangedEdges(previousEdges, nextEdges, prefix) {
  const changed = []
  const rowCount = Math.max(previousEdges?.length || 0, nextEdges?.length || 0)

  for (let row = 0; row < rowCount; row++) {
    const previousRow = previousEdges?.[row] || []
    const nextRow = nextEdges?.[row] || []
    const colCount = Math.max(previousRow.length, nextRow.length)

    for (let col = 0; col < colCount; col++) {
      const previousValue = previousRow[col] || 'EMPTY'
      const nextValue = nextRow[col] || 'EMPTY'
      if (previousValue === 'EMPTY' && nextValue === 'LINE') {
        changed.push(`${prefix}-${row}-${col}`)
      }
    }
  }

  return changed
}

export default function Board({ rows, cols, hEdges, vEdges, cells, player, onMove, onMoveError, theme }) {
  const colors = theme?.colors || DEFAULT_COLORS
  const handleEdgeClick = useBoardMove({ player, onMove, onError: onMoveError })
  const previousEdgesRef = useRef({ hEdges: null, vEdges: null })
  const clearHighlightsRef = useRef(null)
  const [highlightedEdges, setHighlightedEdges] = useState([])
  const { width, height } = useMemo(() => ({
    width: OFFSET * 2 + cols * CELL_SIZE,
    height: OFFSET * 2 + rows * CELL_SIZE,
  }), [rows, cols])
  const highlightedEdgeSet = useMemo(() => new Set(highlightedEdges), [highlightedEdges])

  useEffect(() => {
    const previous = previousEdgesRef.current
    if (!previous.hEdges || !previous.vEdges) {
      previousEdgesRef.current = { hEdges, vEdges }
      return
    }

    const changedEdges = [
      ...collectChangedEdges(previous.hEdges, hEdges, 'h'),
      ...collectChangedEdges(previous.vEdges, vEdges, 'v'),
    ]

    previousEdgesRef.current = { hEdges, vEdges }

    if (!changedEdges.length) {
      return
    }

    setHighlightedEdges(changedEdges)
    clearTimeout(clearHighlightsRef.current)
    clearHighlightsRef.current = setTimeout(() => setHighlightedEdges([]), 560)
  }, [hEdges, vEdges])

  useEffect(() => () => clearTimeout(clearHighlightsRef.current), [])

  return (
    <svg
      width={width}
      height={height}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${width} ${height}`}
      className="board-shell block h-auto max-w-full rounded-xl border border-gsborder bg-gssurface"
      style={{ backgroundColor: colors.boardBg, borderColor: colors.border }}
    >
      <g>
        <BoardCellBackgrounds rows={rows} cols={cols} colors={colors} />
        <BoardHorizontalEdges
          rows={rows}
          cols={cols}
          hEdges={hEdges}
          colors={colors}
          highlightedEdges={highlightedEdgeSet}
          onEdgeClick={handleEdgeClick}
        />
        <BoardVerticalEdges
          rows={rows}
          cols={cols}
          vEdges={vEdges}
          colors={colors}
          highlightedEdges={highlightedEdgeSet}
          onEdgeClick={handleEdgeClick}
        />
        <BoardDots rows={rows} cols={cols} colors={colors} />
        <BoardValues rows={rows} cols={cols} cells={cells} colors={colors} />
      </g>
    </svg>
  )
}
