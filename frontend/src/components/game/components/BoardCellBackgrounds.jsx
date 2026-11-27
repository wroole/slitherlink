import { CELL_SIZE, OFFSET } from '../constants.js'

export default function BoardCellBackgrounds({ rows, cols, colors }) {
  const cellBackgrounds = []

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      cellBackgrounds.push(
        <rect
          key={`bg-${r}-${c}`}
          x={OFFSET + c * CELL_SIZE + 8}
          y={OFFSET + r * CELL_SIZE + 8}
          width={CELL_SIZE - 16}
          height={CELL_SIZE - 16}
          rx="6"
          fill={colors.cell}
          opacity="0.45"
          pointerEvents="none"
        />
      )
    }
  }

  return cellBackgrounds
}
