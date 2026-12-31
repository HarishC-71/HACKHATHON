/**
 * Uses the browser's print engine ("Save as PDF"): selectable text, full Unicode (₹, Hindi, etc.)
 * and no extra library. Print styles in index.css hide the app chrome.
 */
export function exportToPdf(title) {
  const previous = document.title
  document.title = `${title} - Project Brief`.replace(/[\\/:*?"<>|]/g, ' ') // suggested file name
  window.addEventListener('afterprint', () => { document.title = previous }, { once: true })
  window.print()
}
