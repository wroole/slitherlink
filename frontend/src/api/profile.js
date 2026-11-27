import { JSON_BODY_HEADERS, JSON_HEADERS, PROFILE_URL, requestJson, requestObject } from './shared.js'

export async function fetchUserProfile(username) {
    return requestJson(`${PROFILE_URL}/${encodeURIComponent(username)}`, { headers: JSON_HEADERS }, 'Profile not found')
}

export async function updateUserProfile(username, updates) {
    return requestObject(`${PROFILE_URL}/${encodeURIComponent(username)}`, {
        method: 'PATCH',
        headers: JSON_BODY_HEADERS,
        body: JSON.stringify(updates),
    }, 'Profile update failed')
}

export async function updateProfileRole(username, role) {
    return requestObject(`${PROFILE_URL}/${encodeURIComponent(username)}/role`, {
        method: 'PATCH',
        headers: JSON_BODY_HEADERS,
        body: JSON.stringify({ role }),
    }, 'Role update failed')
}

export async function fetchBoardThemes() {
    return requestJson(`${PROFILE_URL}/themes`, { headers: JSON_HEADERS }, 'Board themes fetch failed')
}

export async function searchUsers(nickname) {
    return requestJson(`${PROFILE_URL}/search/${encodeURIComponent(nickname)}`, { headers: JSON_HEADERS }, 'User search failed')
}

export async function fetchFriends(username) {
    return requestObject(`${PROFILE_URL}/${encodeURIComponent(username)}/friends`, { headers: JSON_HEADERS }, 'Friends fetch failed')
}

export async function sendFriendRequest(username, targetUsername) {
    return requestObject(`${PROFILE_URL}/${encodeURIComponent(username)}/friends/${encodeURIComponent(targetUsername)}`, {
        method: 'POST',
        headers: JSON_HEADERS,
    }, 'Friend request failed')
}

export async function acceptFriendRequest(username, requesterUsername) {
    return requestObject(`${PROFILE_URL}/${encodeURIComponent(username)}/friends/${encodeURIComponent(requesterUsername)}/accept`, {
        method: 'POST',
        headers: JSON_HEADERS,
    }, 'Accept friend failed')
}

export async function removeFriend(username, targetUsername) {
    return requestObject(`${PROFILE_URL}/${encodeURIComponent(username)}/friends/${encodeURIComponent(targetUsername)}`, {
        method: 'DELETE',
        headers: JSON_HEADERS,
    }, 'Remove friend failed')
}
