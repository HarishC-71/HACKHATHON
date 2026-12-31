'use strict';

/**
 * Length-preserving normalisation. Every offset in the result points to the same
 * character in the original, so evidence can always be sliced from the original.
 */
function normalise(text) {
  return text.replace(/[\u2018\u2019\u02BC]/g, "'").replace(/[\u201C\u201D]/g, '"');
}

/** Trim whitespace and dangling punctuation from a [start, end) span. */
function trimSpan(text, start, end) {
  while (start < end && /[\s,;:\-–—]/.test(text[start])) start += 1;
  while (end > start && /[\s,;:.!?\-–—]/.test(text[end - 1])) end -= 1;
  return { start, end };
}

function capitalise(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

module.exports = { normalise, trimSpan, capitalise };
