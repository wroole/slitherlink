export function storedValue(key) {
    return localStorage.getItem(key) || ''
}

export function storeOrRemove(key, value) {
    if (value) {
        localStorage.setItem(key, value)
        return
    }

    localStorage.removeItem(key)
}

export function sameUser(first, second) {
    return Boolean(first && second && first.toLowerCase() === second.toLowerCase())
}

export function safeList(value) {
    return Array.isArray(value) ? value : []
}

export function contentWidth(cols) {
    if (cols >= 10) return '1200px'
    if (cols >= 7) return '1060px'
    return '980px'
}
