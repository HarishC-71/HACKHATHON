const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Finds a phrase ignoring case and whitespace differences. Returns [start, end] or null. */
export function findPhrase(text, phrase) {
  const words = phrase?.trim().replace(/^["'“‘]+|["'”’]+$/g, '').split(/\s+/).filter(Boolean)
  if (!words?.length) return null
  const match = new RegExp(words.map(escape).join('\\s+'), 'i').exec(text)
  return match ? [match.index, match.index + match[0].length] : null
}

/** Splits text into segments, each listing the requirement items that cover it (handles overlaps). */
export function segmentText(text, items) {
  const ranges = items
    .filter((item) => item.status !== 'missing')
    .map((item) => ({ item, range: findPhrase(text, item.sourceText) }))
    .filter((r) => r.range)

  const cuts = [...new Set([0, text.length, ...ranges.flatMap((r) => r.range)])].sort((a, b) => a - b)

  return cuts.slice(0, -1).map((start, i) => {
    const end = cuts[i + 1]
    return {
      start,
      text: text.slice(start, end),
      items: ranges.filter((r) => r.range[0] <= start && r.range[1] >= end).map((r) => r.item),
    }
  })
}
