'use strict';

const SOURCE = [
  'maybe', 'if', 'unless', 'assuming', 'provided that', 'possibly',
  'not (?:essential|critical|a (?:priority|must))', 'perhaps', 'might', 'could', 'probably', 'potentially',
  'optional(?:ly)?', 'if (?:possible|budget (?:allows|permits)|time (?:allows|permits)|we can|needed)',
  'not (?:sure|certain|decided)', 'unsure', 'undecided', 'consider(?:ing)?', 'thinking (?:about|of)',
  'nice[- ]to[- ]have', 'would be nice', 'ideally', 'open to', 'we think', 'i think', 'tbd', 'tbc',
  'to be (?:decided|confirmed)', 'or something', 'whether', 'either', 'at some point', 'eventually',
  'later(?! than)', 'in (?:the )?future', 'phase (?:2|two)', 'down the line', 'depending on',
  // "may" as a modal verb, not the month
  'may (?=be\\b|add\\b|need\\b|want\\b|include\\b|have\\b|also\\b|or may\\b|later\\b)',
  '(?:we|i|it|you|they) may',
].join('|');

const UNCERTAINTY = new RegExp(`\\b(?:${SOURCE})(?![\\w-])`, 'i');

/** "Can you add chat?" is treated as a question, not as a confirmation. */
function findUncertainty(clause, isQuestion) {
  const m = UNCERTAINTY.exec(clause);
  if (m) return m[0].trim();
  return isQuestion ? '?' : null;
}

module.exports = { findUncertainty, UNCERTAINTY };
