import { AUTH_URL, JSON_BODY_HEADERS, JSON_HEADERS, requestJson, requestObject } from './shared.js'

export async function registerUser({ username, email, password, confirmPassword }) {
    const payload = { username, email, password, confirmPassword }
    const data = await requestObject(`${AUTH_URL}/register`, {
        method: 'POST',
        headers: JSON_BODY_HEADERS,
        body: JSON.stringify(payload),
    }, 'Registration failed')
    return { username: data.username || username, ...data }
}

export async function login({ username, password }) {
    const payload = { username, password }
    const data = await requestObject(`${AUTH_URL}/login`, {
        method: 'POST',
        headers: JSON_BODY_HEADERS,
        body: JSON.stringify(payload),
    }, 'Login failed')
    return { username: data.username || username, email: data.email, profile: data.profile }
}

export async function logoutUser() {
    return requestJson(`${AUTH_URL}/logout`, {
        method: 'POST',
        headers: JSON_HEADERS,
    }, 'Logout failed')
}

export async function fetchAuthSession() {
    return requestJson(`${AUTH_URL}/session`, { headers: JSON_HEADERS }, 'Session check failed')
}

export async function checkUsername(username) {
    const data = await requestJson(`${AUTH_URL}/check-username/${encodeURIComponent(username)}`, { headers: JSON_HEADERS }, 'Check failed')
    return data.taken === true
}
