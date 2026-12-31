'use strict';

const { CATALOG } = require('../rules/catalog.rules');
const { VERBS, SUBJECT, USERS } = require('../rules/cue.rules');
const { UNCERTAINTY } = require('../rules/uncertainty.rules');
const { findNegations } = require('../rules/negation.rules');
const { trimSpan } = require('../utils/text');

const ABBREVIATION = /(?:\b(?:e\.g|i\.e|vs|mr|mrs|ms|dr|approx|rs|no)|\betc(?=\.\s+[a-z]))$/i;
const BULLET = /^\s*(?:[-*•]|\d{1,2}[.)])\s+/;
const CONNECTOR =
  /(?:,\s*|\s+)(but|however|although|though|whereas|and also|and then|and|also|then|plus|with)\b,?\s*|,\s+|\s+[-–—]\s+/gi;
const CONTRAST = new Set(['but', 'however', 'although', 'though', 'whereas']);
const NEW_REQUEST = new RegExp(
  `^(?:(?:please|also|then|kindly)\\s+)?(?:${VERBS}\\b|${SUBJECT}(?:'d)?\\s+(?:need|want|require|should|must|would|will|might|may|could)|${USERS}\\s+(?:should|must|can|need|will)\\b)`,
  'i'
);

const hasItem = (s) => CATALOG.some((c) => s.search(c.pattern) !== -1);

/** Split one line into sentences, keeping offsets into the full text. */
function splitSentences(text, lineStart, lineEnd) {
  const line = text.slice(lineStart, lineEnd);
  const spans = [];
  let from = 0;
  const boundary = /[.!?]+(?=\s|$)|;|[.!?](?=[A-Z][a-z])/g;
  let m;
  while ((m = boundary.exec(line))) {
    if (m[0] === '.' && ABBREVIATION.test(line.slice(Math.max(0, m.index - 8), m.index))) continue;
    spans.push({ start: lineStart + from, end: lineStart + m.index, isQuestion: m[0].includes('?') });
    from = m.index + m[0].length;
  }
  spans.push({ start: lineStart + from, end: lineEnd, isQuestion: false });
  return spans;
}

function shouldSplit(connector, before, after) {
  if (!before.trim() || !after.trim()) return false;
  // A leading condition governs the whole sentence: "If funded, add an app".
  if (/^\s*(?:if|unless|assuming|provided that|in case|depending on)\b/i.test(before)) return false;
  const startsNegation = findNegations(after).some((n) => n.start === 0);
  const startsUncertainty = after.search(UNCERTAINTY) === 0;

  // A trailing qualifier ("..., but not sure") stays with what it qualifies.
  if (CONTRAST.has(connector)) return hasItem(after) || NEW_REQUEST.test(after);
  if (NEW_REQUEST.test(after)) return true;
  return (startsNegation || startsUncertainty) && hasItem(after);
}

function splitClauses(text, sentence) {
  const body = text.slice(sentence.start, sentence.end);
  const cuts = [{ at: 0, resume: 0 }];
  for (const m of body.matchAll(CONNECTOR)) {
    const resume = m.index + m[0].length;
    const connector = (m[1] || '').toLowerCase();
    const previous = cuts[cuts.length - 1].resume;
    if (m.index < previous) continue;
    if (shouldSplit(connector, body.slice(previous, m.index), body.slice(resume))) {
      cuts.push({ at: m.index, resume });
    }
  }

  return cuts
    .map((cut, i) => {
      const end = i + 1 < cuts.length ? cuts[i + 1].at : body.length;
      return trimSpan(text, sentence.start + cut.resume, sentence.start + end);
    })
    .filter((span) => span.end > span.start);
}

/**
 * Returns sentences, each with its clauses. A line ending in ":" acts as a
 * heading whose wording ("Do not include:") applies to the bullets under it.
 */
function splitText(text) {
  const sentences = [];
  let heading = '';
  let offset = 0;

  for (const rawLine of text.split('\n')) {
    const lineStart = offset;
    offset += rawLine.length + 1;

    const bullet = BULLET.exec(rawLine);
    const contentStart = lineStart + (bullet ? bullet[0].length : 0);
    const content = text.slice(contentStart, lineStart + rawLine.length).trim();
    if (!content) continue;

    if (content.endsWith(':')) {
      heading = content.slice(0, -1);
      continue;
    }
    if (!bullet) heading = '';

    for (const sentence of splitSentences(text, contentStart, lineStart + rawLine.length)) {
      const clauses = splitClauses(text, sentence).map((c) => ({ ...c, isQuestion: sentence.isQuestion }));
      if (clauses.length) sentences.push({ clauses, heading: bullet ? heading : '' });
    }
  }
  return sentences;
}

module.exports = { splitText };
