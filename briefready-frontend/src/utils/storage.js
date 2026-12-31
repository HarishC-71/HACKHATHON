const KEY = 'briefready:v1'

export function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    if (saved && Array.isArray(saved.analyses)) return saved
  } catch {
    /* storage unavailable or corrupted: start clean */
  }
  return { analyses: [], currentId: null }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* quota or private mode: keep working in memory */
  }
}
