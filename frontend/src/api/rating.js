import { BACKEND, GAME_NAME, JSON_HEADERS, RATING_URL, buildUrl, requestJson } from './shared.js'

export async function sendRating({ rating, player }) {
    const url = buildUrl(BACKEND, { rating, player: player || 'Anonymous' })
    return requestJson(url, { headers: JSON_HEADERS }, 'Rating failed')
}

export async function fetchAverageRating() {
    return requestJson(`${RATING_URL}/average/${encodeURIComponent(GAME_NAME)}`, {
        headers: JSON_HEADERS,
    }, 'Rating fetch failed')
}
