import { GAME_NAME, JSON_HEADERS, SCORE_URL, requestJson } from './shared.js'

export async function fetchScores(scoreKey = GAME_NAME) {
    const data = await requestJson(`${SCORE_URL}/${encodeURIComponent(scoreKey || GAME_NAME)}`, {
        headers: JSON_HEADERS,
    }, 'Scores fetch failed')
    return Array.isArray(data) ? data : []
}
