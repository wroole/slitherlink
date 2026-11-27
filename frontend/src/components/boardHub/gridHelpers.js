import { DEFAULT_EDITOR_COLS, DEFAULT_EDITOR_ROWS } from './constants.js'

export function clampDimension(value, fallback) {
    const parsed = Number(value)
    if (!Number.isFinite(parsed)) {
        return fallback
    }
    return Math.max(1, Math.min(15, Math.trunc(parsed)))
}

export function createGrid(rows, cols, fill = -1) {
    return Array.from({ length: rows }, () => Array.from({ length: cols }, () => fill))
}

export function resizeGrid(cells, rows, cols, fill = -1) {
    return Array.from({ length: rows }, (_, rowIndex) =>
        Array.from({ length: cols }, (_, colIndex) => cells?.[rowIndex]?.[colIndex] ?? fill)
    )
}

export function cloneCells(cells, fallbackRows = DEFAULT_EDITOR_ROWS, fallbackCols = DEFAULT_EDITOR_COLS) {
    if (!Array.isArray(cells) || !cells.length) {
        return createGrid(fallbackRows, fallbackCols)
    }

    const rows = clampDimension(cells.length, fallbackRows)
    const cols = clampDimension(
        Array.isArray(cells[0]) && cells[0].length ? cells[0].length : fallbackCols,
        fallbackCols
    )

    return Array.from({ length: rows }, (_, rowIndex) =>
        Array.from({ length: cols }, (_, colIndex) => {
            const rawValue = cells?.[rowIndex]?.[colIndex]
            return Number.isFinite(Number(rawValue)) ? Number(rawValue) : -1
        })
    )
}

export function cycleClue(value) {
    if (value < -1 || value > 3) {
        return -1
    }
    return value === 3 ? -1 : value + 1
}
