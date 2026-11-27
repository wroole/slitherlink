import { MAX_AVATAR_SIZE } from './constants.js'

export function sameUser(first, second) {
  return Boolean(first && second && first.toLowerCase() === second.toLowerCase())
}

export function emptySocialState() {
  return { friends: [], incomingRequests: [], outgoingRequests: [] }
}

export function normalizeSocial(data) {
  return {
    friends: data?.friends || [],
    incomingRequests: data?.incomingRequests || [],
    outgoingRequests: data?.outgoingRequests || [],
  }
}

export function avatarUploadError(file) {
  if (!file.type.startsWith('image/')) {
    return 'Avatar must be an image file'
  }
  if (file.size > MAX_AVATAR_SIZE) {
    return 'Avatar image must be under 150 KB'
  }
  return ''
}

export function statusLabel(status) {
  switch (status) {
    case 'ACCEPTED':
      return 'Remove'
    case 'PENDING_OUTGOING':
      return 'Pending'
    case 'PENDING_INCOMING':
      return 'Accept'
    default:
      return 'Add'
  }
}

export function initials(name) {
  const value = (name || 'U').trim()
  if (!value) return 'U'
  return value.slice(0, 2).toUpperCase()
}

export function formatDate(dateStr) {
  if (!dateStr) return 'N/A'
  const date = new Date(dateStr)
  return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
}

export function formatDuration(ms) {
  if (!ms) return '0s'
  const totalSeconds = Math.floor(ms / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  if (hours > 0) return `${hours}h ${minutes}m`
  if (minutes > 0) return `${minutes}m ${seconds}s`
  return `${seconds}s`
}
