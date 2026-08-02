// Returns a short human-readable "time ago" string for a timestamp.
export function timeAgo(dateInput) {
  const date = new Date(dateInput)
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)

  if (Number.isNaN(seconds)) return ''
  if (seconds < 5) return 'just now'

  const units = [
    { label: 'year', secs: 31536000 },
    { label: 'month', secs: 2592000 },
    { label: 'day', secs: 86400 },
    { label: 'hour', secs: 3600 },
    { label: 'minute', secs: 60 },
    { label: 'second', secs: 1 },
  ]

  for (const { label, secs } of units) {
    const value = Math.floor(seconds / secs)
    if (value >= 1) {
      return `${value} ${label}${value > 1 ? 's' : ''} ago`
    }
  }
  return 'just now'
}
