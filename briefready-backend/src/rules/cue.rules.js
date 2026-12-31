'use strict';

/**
 * Request cues: the evidence that the client is actually asking for something.
 * Without a cue, a recognised keyword is never confirmed.
 */
const VERBS =
  '(?:build|create|develop|design|redesign|rebuild|add|include|integrate|implement|make|set[- ]?up|launch|deliver|provide|write)';

const SUBJECT =
  "(?:we|i|the client|client|it|this|the (?:web)?site|the website|the app|the platform|the project|the system|(?:the )?(?:landing )?page)";

const USERS =
  '(?:users|students|customers|visitors|members|admins?|parents|teachers|clients|people|patients|guests)';

const CUE_SOURCES = [
  // Imperative at the start of a clause
  `^(?:(?:please|also|and|then|plus|kindly|just|additionally|we|i|with)[ ,]+)*${VERBS}\\b`,
  // "we need", "the site should include"
  `\\b${SUBJECT}(?:'d| would)? (?:also |really |definitely )?(?:needs?|wants?|requires?)\\b`,
  // "like"/"love" only count as "would like": "I love their gallery" is not a request
  `\\b${SUBJECT}(?:'d| would) (?:also |really )?(?:like|love)\\b`,
  `\\b(?:do not|don't) forget to ${VERBS}\\b`,
  `\\b(?:we|i) (?:am |are )?(?:looking for|need you to|want you to)\\b`,
  `\\b(?:must|should|will|needs? to|has to|have to) (?:also )?(?:have|include|support|feature|offer|allow|contain|show|display)\\b`,
  `\\b(?:must|should|needs to|has to) (?:also )?be\\b`,
  `\\b${USERS} (?:should|must|need to|needs to|can|will)(?: be able to)?\\b`,
  // Fragments that are requests on their own
  `^(?:(?:also|and|plus)[ ,]+)?(?:need|needs|want|require|requires|looking for)\\b`,
  `\\b(?:can|could|would) you\\b`,
  `^(?:(?:please|also|and) )*use\\b`,
  `\\b${USERS} needs? (?=(?:a|an|the)\\b)`,
  `\\bplease ${VERBS}\\b`,
];

const CUES = CUE_SOURCES.map((s) => new RegExp(s, 'i'));

/** "... is required", "... should be included" — a cue that follows the item. */
const POST_CUE =
  /^(?: (?:page|section|feature|system))?(?: is| are)?(?: also)? (?:(?:required|needed|essential|mandatory|a must)\b|(?:must|should|needs? to|has to) be (?:included|added|built|implemented|integrated|provided|created)\b|to be (?:included|added)\b)/i;

const PROJECT_SUBJECT_POST = /^ (?:should|must|needs to|has to|will)\b(?! not)/i;

/** The match describes something else ("a page about payments", "payment company"). */
const DESCRIPTIVE_BEFORE =
  /\b(?:about|like|similar to|explaining|regarding|related to|on how to|for (?:our|my|a|an))\b/i;
const DESCRIPTIVE_AFTER =
  /^[- ](?:company|business|team|agency|provider|writer|writing|course|posts? about|article|expert|industry|manager|developer)s?\b/i;

/** Statements about the past or about somebody else are not requests. */
const NON_REQUEST_CONTEXT =
  /\b(?:competitors?|another company|other (?:companies|sites|websites)|their (?:web)?site|used to|previously|last (?:time|year)|(?:we|i) (?:had|wanted|needed|already have|currently have|have a|have an)|already (?:has|have)|currently has)\b/i;

/** Returns the end offset of the earliest request cue, or -1. */
function findCueEnd(clause) {
  let best = -1;
  for (const cue of CUES) {
    const m = cue.exec(clause);
    if (m) {
      const end = m.index + m[0].length;
      if (best === -1 || end < best) best = end;
    }
  }
  return best;
}

module.exports = {
  VERBS,
  SUBJECT,
  USERS,
  POST_CUE,
  PROJECT_SUBJECT_POST,
  DESCRIPTIVE_BEFORE,
  DESCRIPTIVE_AFTER,
  NON_REQUEST_CONTEXT,
  findCueEnd,
};
