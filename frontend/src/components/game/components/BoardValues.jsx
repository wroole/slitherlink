import { CELL_SIZE, OFFSET } from '../constants.js'

export default function BoardValues({ rows, cols, cells, colors }) {
  const values = []

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const value = cells?.[r]?.[c]
      if (typeof value !== 'number' || value < 0) continue

      values.push(
        <text
          key={`cell-${r}-${c}`}
          x={OFFSET + c * CELL_SIZE + 35}
          y={OFFSET + r * CELL_SIZE + 42}
          textAnchor="middle"
          fontSize="22"
          fill={colors.value}
          fontFamily="Space Mono, monospace"
          fontWeight="700"
          pointerEvents="none"
        >
          {value}
        </text>
      )
    }
  }

  return values
}
