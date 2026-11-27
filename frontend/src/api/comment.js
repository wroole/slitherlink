import { BACKEND, COMMENT_URL, GAME_NAME, JSON_HEADERS, buildUrl, requestJson } from './shared.js'

function pad(value) {
    return String(value).padStart(2, '0')
}

function formatCommentedOn(value) {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) {
        return ''
    }

    return `${pad(date.getDate())}.${pad(date.getMonth() + 1)} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function normalizeComment(comment) {
    return {
        player: comment?.player || 'Anonymous',
        comment: comment?.comment || '',
        commentedOn: formatCommentedOn(comment?.commentedOn),
        verified: Boolean(comment?.verified),
    }
}

export async function postComment({ comment, player }) {
    const url = buildUrl(BACKEND, { comment, player: player || 'Anonymous' })
    return requestJson(url, { headers: JSON_HEADERS }, 'Comment failed')
}

export async function fetchComments() {
    const data = await requestJson(`${COMMENT_URL}/${encodeURIComponent(GAME_NAME)}`, {
        headers: JSON_HEADERS,
    }, 'Comments fetch failed')
    return Array.isArray(data) ? data.map(normalizeComment) : []
}
