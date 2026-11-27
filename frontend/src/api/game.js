import { BACKEND, JSON_HEADERS, buildUrl, requestJson } from './shared.js'

export async function fetchGameState() {
    return requestJson(BACKEND, { headers: JSON_HEADERS }, 'Server error')
}

export async function makeMove({ row, col, horizontal, player }) {
    const url = buildUrl(BACKEND, {
        row,
        col,
        horizontal: horizontal ? 'true' : 'false',
        player: player || 'Anonymous',
    })
    return requestJson(url, { headers: JSON_HEADERS }, 'Move failed')
}

export async function startNewGame({ player, difficulty, boardId }) {
    const url = buildUrl(BACKEND, {
        newGame: 'true',
        player: player || 'Anonymous',
        difficulty: difficulty || 'EASY',
        boardId: boardId || null,
    })
    return requestJson(url, { headers: JSON_HEADERS }, 'New game failed')
}
