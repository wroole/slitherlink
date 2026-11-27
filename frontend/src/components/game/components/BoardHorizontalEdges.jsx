import BoardEdge from './BoardEdge.jsx'
import { CELL_SIZE, OFFSET, PADDING } from '../constants.js'

export default function BoardHorizontalEdges({ rows, cols, hEdges, colors, highlightedEdges, onEdgeClick }) {
  const edges = []

  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c < cols; c++) {
      const state = hEdges?.[r]?.[c] || 'EMPTY'
      const x1 = OFFSET + c * CELL_SIZE + PADDING
      const y1 = OFFSET + r * CELL_SIZE
      const x2 = OFFSET + (c + 1) * CELL_SIZE - PADDING
      const y2 = y1

      edges.push(
        <BoardEdge
          key={`h-${r}-${c}`}
          className="edge-h cursor-pointer"
          state={state}
          highlighted={highlightedEdges?.has(`h-${r}-${c}`)}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          colors={colors}
          onClick={() => onEdgeClick(r, c, true)}
        />
      )
    }
  }

  return edges
}
