import BoardEdge from './BoardEdge.jsx'
import { CELL_SIZE, OFFSET, PADDING } from '../constants.js'

export default function BoardVerticalEdges({ rows, cols, vEdges, colors, highlightedEdges, onEdgeClick }) {
  const edges = []

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c <= cols; c++) {
      const state = vEdges?.[r]?.[c] || 'EMPTY'
      const x1 = OFFSET + c * CELL_SIZE
      const y1 = OFFSET + r * CELL_SIZE + PADDING
      const x2 = x1
      const y2 = OFFSET + (r + 1) * CELL_SIZE - PADDING

      edges.push(
        <BoardEdge
          key={`v-${r}-${c}`}
          className="edge-v cursor-pointer"
          state={state}
          highlighted={highlightedEdges?.has(`v-${r}-${c}`)}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          colors={colors}
          onClick={() => onEdgeClick(r, c, false)}
        />
      )
    }
  }

  return edges
}
