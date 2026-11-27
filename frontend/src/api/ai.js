import { AI_CHAT, AI_HEALTH, JSON_BODY_HEADERS, asObject, readJsonSafely } from './shared.js'

export async function checkAiHealth() {
    try {
        const response = await fetch(AI_HEALTH)
        return response.ok
    } catch {
        return false
    }
}

export async function sendAiMessage(content) {
    const response = await fetch(AI_CHAT, {
        method: 'POST',
        headers: JSON_BODY_HEADERS,
        body: JSON.stringify({ content }),
    })
    if (!response.ok) {
        const error = asObject(await readJsonSafely(response))
        throw new Error(error.detail || `AI error ${response.status}`)
    }
    return response.json()
}
