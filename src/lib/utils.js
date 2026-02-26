export const SPORTS = [
  { value: 'nba', label: '🏀 NBA' },
  { value: 'nfl', label: '🏈 NFL' },
  { value: 'mlb', label: '⚾ MLB' },
  { value: 'nhl', label: '🏒 NHL' },
  { value: 'soccer', label: '⚽ Soccer' },
  { value: 'ncaabb', label: '🏀 NCAA Basketball' },
  { value: 'ncaafb', label: '🏈 NCAA Football' },
  { value: 'other', label: '🏅 Other' },
]

export function getSportClass(sport) {
  const map = {
    nba: 'sport-nba',
    nfl: 'sport-nfl',
    mlb: 'sport-mlb',
    nhl: 'sport-nhl',
    soccer: 'sport-soccer',
  }
  return map[sport] || 'sport-other'
}

export function getSportLabel(sport) {
  return SPORTS.find(s => s.value === sport)?.label || sport?.toUpperCase() || ''
}

export function renderStarsArray(rating) {
  const full = Math.floor(rating)
  const arr = []
  for (let i = 1; i <= 5; i++) {
    arr.push(i <= full ? 'filled' : 'empty')
  }
  return arr
}

export function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  })
}

const AVATAR_COLORS = [
  '#e8563a', '#f5c842', '#4caf7d',
  '#6da0ff', '#c07aff', '#ff9f5a'
]

export function getAvatarColor(str = '') {
  let hash = 0
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash)
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

export function getInitials(username = '') {
  return username.slice(0, 2).toUpperCase()
}
