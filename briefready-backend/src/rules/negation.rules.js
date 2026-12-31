'use strict';

/** Phrases containing "no/not/don't" that do not exclude anything. Blanked (same length) first. */
const NEUTRAL =
  /\b(?:not only|not just|no later than|no problem|not sure|no idea|(?:do not|don't) forget(?: to)?|why not|no matter|(?:can't|cannot) wait)\b/gi;

const NEGATION =
  /\b(?:do not|does not|don't|doesn't|will not|won't|should not|shouldn't|must not|mustn't|cannot|can't|refrain from|decided against|neither|not|no|never|without|excluding|exclude[sd]?|avoid|skip|remove|out of scope:?)(?![\w'-])/gi;

/** Words allowed between a negation and the item it excludes. */
const LINKING_WORDS = new Set(
  ('a an the any include includes including included add adding build create need needs needed want wants wanted ' +
    'have has having use implement integrate or and nor for of to be it we is are now yet at all separate ' +
    'extra new online own kind sort type page section feature system looking longer require adding').split(' ')
);

const POST_NEGATION =
  /^(?: (?:page|section|feature|system))?(?:(?: is| are)? (?:not|never) (?:needed|required|necessary|included|wanted)\b|(?: isn't| aren't) (?:needed|required|necessary|included|wanted)\b|(?: should not| shouldn't| must not| mustn't) be (?:included|added|built)\b|(?: is| are)? (?:excluded|out of scope)\b)/i;

const STATES_CURRENT_SITUATION = /\b(?:(?:we|i) (?:have|has|got)|there(?: is|'s| are)|currently)\b/i;

const blankNeutral = (clause) => clause.replace(NEUTRAL, (m) => ' '.repeat(m.length));

function findNegations(clause) {
  return [...blankNeutral(clause).matchAll(NEGATION)].map((m) => ({
    start: m.index,
    end: m.index + m[0].length,
    word: m[0].toLowerCase(),
  }));
}

/**
 * True only when nothing but linking words (or other listed items) separates the
 * negation from the item: "no blog or chat" links both; "without creating an
 * account" does not link "account".
 */
function isLinked(clause, negation, match, allMatches) {
  if (negation.end > match.start) return false;
  // "Users can't log in" reports a problem; "we don't have a logo" reports a gap.
  // Neither is an instruction to leave something out.
  if (negation.word === "can't" || negation.word === 'cannot') return false;
  const lead = clause.slice(0, negation.start);
  if (STATES_CURRENT_SITUATION.test(lead) && !/\b(?:make sure|ensure)\b/i.test(lead)) return false;
  if (/^(?:do not|does not|don't|doesn't)$/.test(negation.word) && /\bha(?:ve|s|ving)\b/i.test(clause.slice(negation.end, match.start))) return false;
  let gap = clause.slice(0, match.start);
  for (const other of allMatches) {
    if (other !== match && other.end <= match.start) {
      gap = gap.slice(0, other.start) + ' '.repeat(other.end - other.start) + gap.slice(other.end);
    }
  }
  const words = gap.slice(negation.end).toLowerCase().match(/[a-z']+/g) || [];
  return words.every((w) => LINKING_WORDS.has(w));
}

module.exports = { findNegations, isLinked, POST_NEGATION, LINKING_WORDS };
