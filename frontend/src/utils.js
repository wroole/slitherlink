export function formatTime(seconds) {
  const safe = Number.isFinite(Number(seconds)) ? Number(seconds) : 0
  const h = Math.floor(safe / 3600)
  const m = Math.floor((safe % 3600) / 60)
  const s = safe % 60
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':')
}

export function toNumber(value, fallback) {
  const n = Number(value)
  return Number.isFinite(n) ? n : fallback
}

export function formatAverageRating(value) {
  const rating = toNumber(value, 0)
  return rating > 0 ? rating.toFixed(1) : ''
}

export function rankColorClass(index) {
  if (index === 0) return 'text-gsgold'
  if (index === 1) return 'text-gssilver'
  if (index === 2) return 'text-gsbronze'
  return 'text-gsmuted'
}
