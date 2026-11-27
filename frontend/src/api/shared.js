export const BACKEND = '/slitherlink'
export const AI_CHAT = '/ai/chat'
export const AI_HEALTH = '/ai/health'
export const AUTH_URL = '/api/auth'
export const BOARD_URL = '/api/boards'
export const COMMENT_URL = '/api/comment'
export const GAME_NAME = 'slitherlink'
export const PROFILE_URL = '/api/profile'
export const RATING_URL = '/api/rating'
export const SCORE_URL = '/api/score'
export const JSON_HEADERS = { Accept: 'application/json' }
export const JSON_BODY_HEADERS = { 'Content-Type': 'application/json', Accept: 'application/json' }

export function buildUrl(base, params) {
    const url = new URL(base, window.location.origin)
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            url.searchParams.set(key, String(value))
        }
    })
    return url.toString()
}

export async function readJsonSafely(response) {
    return response.json().catch(() => null)
}

export function asObject(value) {
    return value && typeof value === 'object' ? value : {}
}

export async function requestJson(url, options, errorMessage) {
    const response = await fetch(url, options)
    if (!response.ok) throw new Error(`${errorMessage} ${response.status}`)
    return response.json()
}

export async function requestObject(url, options, errorMessage) {
    const response = await fetch(url, options)
    const data = asObject(await readJsonSafely(response))
    if (!response.ok || data.ok === false) {
        throw new Error(data.message || `${errorMessage} ${response.status}`)
    }
    return data
}
