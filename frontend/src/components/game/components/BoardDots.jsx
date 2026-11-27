import { CELL_SIZE, OFFSET } from '../constants.js'

export default function BoardDots({ rows, cols, colors }) {
  const dots = []

  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= cols; c++) {
      dots.push(
        <circle
          key={`dot-${r}-${c}`}
          cx={OFFSET + c * CELL_SIZE}
          cy={OFFSET + r * CELL_SIZE}
          r="4"
          fill={colors.dot}
          pointerEvents="none"
        />
      )
    }
  }

  return dots
}
