import { BOARD_URL, JSON_BODY_HEADERS, JSON_HEADERS, requestJson, requestObject } from './shared.js'

export async function fetchMyBoards(username) {
    return requestJson(`${BOARD_URL}/mine/${encodeURIComponent(username)}`, { headers: JSON_HEADERS }, 'Boards fetch failed')
}

export async function fetchSharedBoards(username) {
    return requestJson(`${BOARD_URL}/shared/${encodeURIComponent(username)}`, { headers: JSON_HEADERS }, 'Shared boards fetch failed')
}

export async function fetchApprovedBoards() {
    return requestJson(`${BOARD_URL}/approved`, { headers: JSON_HEADERS }, 'Approved boards fetch failed')
}

export async function fetchReviewBoards(username) {
    return requestJson(`${BOARD_URL}/review/${encodeURIComponent(username)}`, { headers: JSON_HEADERS }, 'Review queue fetch failed')
}

export async function createBoardTemplate(username, payload) {
    return requestObject(`${BOARD_URL}/${encodeURIComponent(username)}`, {
        method: 'POST',
        headers: JSON_BODY_HEADERS,
        body: JSON.stringify(payload),
    }, 'Board create failed')
}

export async function updateBoardTemplate(username, publicId, payload) {
    return requestObject(`${BOARD_URL}/${encodeURIComponent(username)}/${encodeURIComponent(publicId)}`, {
        method: 'PATCH',
        headers: JSON_BODY_HEADERS,
        body: JSON.stringify(payload),
    }, 'Board update failed')
}

export async function deleteBoardTemplate(username, publicId) {
    return requestObject(`${BOARD_URL}/${encodeURIComponent(username)}/${encodeURIComponent(publicId)}`, {
        method: 'DELETE',
        headers: JSON_HEADERS,
    }, 'Board delete failed')
}

export async function submitBoardTemplate(username, publicId) {
    return requestObject(`${BOARD_URL}/${encodeURIComponent(username)}/${encodeURIComponent(publicId)}/submit`, {
        method: 'POST',
        headers: JSON_HEADERS,
    }, 'Board submit failed')
}

export async function reviewBoardTemplate(username, publicId, decision) {
    return requestObject(`${BOARD_URL}/${encodeURIComponent(username)}/${encodeURIComponent(publicId)}/review?decision=${encodeURIComponent(decision)}`, {
        method: 'POST',
        headers: JSON_HEADERS,
    }, 'Board review failed')
}
