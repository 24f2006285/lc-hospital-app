// Dates travel as local 'YYYY-MM-DD' and times as 24-hour 'HH:MM', so they sort as text.
const pad = (n) => String(n).padStart(2, '0')

export const toISODate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const today = () => toISODate(new Date())

export const nowTime = () => {
  const d = new Date()
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export const addDays = (offset) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return toISODate(d)
}

export const nextDays = (count = 7) => Array.from({ length: count }, (_, i) => addDays(i))

const parse = (iso) => new Date(`${iso}T00:00:00`)

export const formatDate = (iso) =>
  parse(iso).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })

export const formatDay = (iso) => {
  if (iso === today()) return 'Today'
  if (iso === addDays(1)) return 'Tomorrow'
  return parse(iso).toLocaleDateString(undefined, { weekday: 'long' })
}

export const formatShortDate = (iso) =>
  parse(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })

export const formatTime = (time) => {
  const [h, m] = time.split(':').map(Number)
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'am' : 'pm'}`
}

// Bookable half-hour slots: 9 am to 5 pm with a 1 pm break.
export const DAY_SLOTS = [9, 10, 11, 12, 14, 15, 16].flatMap((h) => [`${pad(h)}:00`, `${pad(h)}:30`])

export const byDateTime = (a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
