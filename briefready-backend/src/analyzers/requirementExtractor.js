'use strict';

const { CATALOG, PROJECT_KEYS } = require('../rules/catalog.rules');
const cues = require('../rules/cue.rules');
const { findNegations, isLinked, POST_NEGATION, LINKING_WORDS } = require('../rules/negation.rules');
const { findUncertainty, UNCERTAINTY } = require('../rules/uncertainty.rules');
const { VAGUE_TERMS } = require('../rules/vagueness.rules');
const { FIELDS, OBJECTIVE } = require('../rules/fields.rules');
const { splitText } = require('./clauseSplitter');
const { normalise, capitalise, trimSpan } = require('../utils/text');

const PLEASANTRY =
  /^(?:hi|hello|hey|dear [a-z ]{1,30}|thanks(?: a lot| so much)?|thank you(?: so much)?|regards|best regards|kind regards|cheers|hope you(?:'re| are) (?:well|doing well)|good (?:morning|afternoon|evening))(?: (?:there|team|all))?$/i;

/** Words that carry no requirement of their own, used to spot unrecognised list items. */
const FILLER = new Set([
  ...LINKING_WORDS,
  ...('also please kindly just some more few good great very our my their your with plus then as on in ' +
    'that this which should must can will would like make sure support functionality options option ' +
    'page pages web site design users user sure really').split(' '),
]);

function findMatches(clause) {
  const found = [];
  for (const item of CATALOG) {
    for (const m of clause.matchAll(item.pattern)) {
      found.push({ item, start: m.index, end: m.index + m[0].length });
    }
  }
  // Longest match wins where patterns overlap.
  found.sort((a, b) => b.end - b.start - (a.end - a.start) || a.start - b.start);
  const kept = [];
  for (const f of found) {
    if (!kept.some((k) => f.start < k.end && k.start < f.end)) kept.push(f);
  }
  return kept.sort((a, b) => a.start - b.start);
}

/** Decide the status of one recognised item inside its clause. */
function classify(match, ctx) {
  const { clause, matches, negations, uncertainty, cueEnd } = ctx;
  const after = clause.slice(match.end);
  const linked = negations.some((n) => isLinked(clause, n, match, matches));
  const excluded = linked || POST_NEGATION.test(after);

  if (excluded) {
    if (negations.length > 1) return 'unknown'; // double negative
    return uncertainty ? 'unclear-exclusion' : 'excluded';
  }
  // A negation we cannot attach to this item: refuse to guess.
  if (negations.some((n) => n.end <= match.start)) return 'unknown';
  if (cues.NON_REQUEST_CONTEXT.test(clause) && !(cueEnd !== -1 && cueEnd <= match.start)) return 'unknown';
  if (uncertainty) return 'unclear';
  if (cues.DESCRIPTIVE_AFTER.test(after)) return 'unknown';

  if (cueEnd !== -1 && cueEnd <= match.start) {
    return cues.DESCRIPTIVE_BEFORE.test(clause.slice(cueEnd, match.start)) ? 'unknown' : 'confirmed';
  }
  if (cues.POST_CUE.test(after)) return 'confirmed';
  if (PROJECT_KEYS.has(match.item.key) && cues.PROJECT_SUBJECT_POST.test(after)) return 'confirmed';
  return 'unknown';
}

/** List entries after a cue that no rule recognises ("... and loyalty points"). */
function findUnrecognisedSegments(clause, cueEnd) {
  const stop = clause.slice(cueEnd).search(/ (?:for|so|in order|by|within|before|because|using|that|which|where|to(?= [a-z]+ ))\b/i);
  const limit = stop === -1 ? clause.length : cueEnd + stop;
  const segments = [];
  let from = cueEnd;

  const separator = /,|\band\b|\bor\b|&|\bplus\b|\bwith\b/gi;
  separator.lastIndex = cueEnd;
  const bounds = [...clause.slice(0, limit).matchAll(separator)].filter((m) => m.index >= cueEnd);
  for (const m of [...bounds, { index: limit, 0: '' }]) {
    segments.push({ start: from, end: m.index });
    from = m.index + m[0].length;
  }
  if (segments.length < 2) return [];

  return segments.filter(({ start, end }) => {
    const part = clause.slice(start, end);
    if (CATALOG.some((c) => part.search(c.pattern) !== -1)) return false;
    if (VAGUE_TERMS.some((v) => v.pattern.test(part))) return false;
    if (FIELDS.some((f) => [...f.confirmed, ...f.unclear].some((p) => p.test(part)))) return false;
    if (UNCERTAINTY.test(part) || findNegations(part).length) return false;
    return (part.toLowerCase().match(/[a-z]{3,}/g) || []).some((w) => !FILLER.has(w));
  });
}

function matchField(field, clause, uncertainty, negated) {
  const confirmed = field.confirmed.some((p) => p.test(clause));
  if (confirmed && !uncertainty && !negated) return 'confirmed';
  if (confirmed || field.unclear.some((p) => p.test(clause))) return 'unclear';
  return null;
}

/** Analyse one clause and append what it supports to `findings`. */
function analyseClause(findings, { clause, source, isQuestion, heading, order }) {
  const uncertainty = findUncertainty(clause, isQuestion) || findUncertainty(heading, false);
  const negations = findNegations(clause);
  const matches = findMatches(clause);
  let cueEnd = cues.findCueEnd(clause);
  let produced = 0;
  let unknown = false;

  const add = (finding) => {
    findings.push({ sourceText: source, order, ...finding });
    produced += 1;
  };

  // Bullets inherit their heading: "Do not include:" or "We need:".
  const headingExcludes = heading && findNegations(heading).length > 0;
  const headingRequests =
    heading && !headingExcludes && /\b(?:need|want|require|must[- ]have|include|requirements|deliverables|features)/i.test(heading);
  if (headingRequests && cueEnd === -1) cueEnd = 0;

  for (const match of matches) {
    let status = classify(match, { clause, matches, negations, uncertainty, cueEnd });
    if (headingExcludes) status = uncertainty ? 'unclear-exclusion' : 'excluded';
    if (status === 'unknown') {
      unknown = true;
      continue;
    }
    add({ kind: 'item', key: match.item.key, title: match.item.title, category: match.item.category, status, uncertainty });
  }

  for (const field of FIELDS) {
    const status = matchField(field, clause, uncertainty, negations.length > 0);
    if (status) add({ kind: 'field', key: field.key, title: field.title, category: 'field', status, uncertainty });
  }

  for (const vague of VAGUE_TERMS) {
    const m = vague.pattern.exec(clause);
    if (m) add({ kind: 'vague', key: vague.key, title: vague.title, category: 'vague', status: 'unclear', term: m[0] });
  }

  if (OBJECTIVE.test(clause) && !uncertainty && negations.length === 0) {
    add({ kind: 'objective', key: `objective-${order}`, title: 'Project objective', category: 'objective', status: 'confirmed' });
  }

  return { produced, unknown, uncertainty, matches, cueEnd };
}

function extractFindings(originalRequest) {
  const text = normalise(originalRequest);
  const findings = [];
  let order = 0;
  let previous = [];

  const notCategorised = (start, end) =>
    findings.push({
      kind: 'uncategorised',
      key: `uncategorised-${start}`,
      title: 'Not categorised',
      category: 'uncategorised',
      status: 'unclear',
      sourceText: originalRequest.slice(start, end),
      order: (order += 1),
    });

  for (const sentence of splitText(text)) {
    const before = findings.length;

    for (const span of sentence.clauses) {
      const clause = text.slice(span.start, span.end);
      if (PLEASANTRY.test(clause)) continue;
      order += 1;

      const result = analyseClause(findings, {
        clause,
        source: originalRequest.slice(span.start, span.end),
        isQuestion: span.isQuestion,
        heading: sentence.heading,
        order,
      });

      if (result.produced === 0) {
        // "Not sure about that yet." downgrades the sentence before it.
        const qualifierOnly = result.uncertainty && !result.matches.length && clause.split(/\s+/).length <= 6;
        if (qualifierOnly && previous.length) {
          for (const f of previous) {
            if (f.status === 'confirmed' || f.status === 'excluded') {
              f.status = f.status === 'excluded' ? 'unclear-exclusion' : 'unclear';
              f.followUp = originalRequest.slice(span.start, span.end);
            }
          }
        } else {
          notCategorised(span.start, span.end);
        }
      } else if (result.cueEnd > 0 && result.matches.length && !findNegations(clause).length) {
        for (const segment of findUnrecognisedSegments(clause, result.cueEnd)) {
          const s = trimSpan(text, span.start + segment.start, span.start + segment.end);
          notCategorised(s.start, s.end);
        }
      }
    }

    const added = findings.slice(before);
    if (added.length) previous = added;
  }

  return mergeFindings(findings);
}

/** One entry per topic. Disagreeing statements become "unclear", never "confirmed". */
function mergeFindings(findings) {
  const byKey = new Map();
  for (const finding of findings) {
    const id = `${finding.kind}:${finding.key}`;
    if (!byKey.has(id)) byKey.set(id, []);
    byKey.get(id).push(finding);
  }

  return [...byKey.values()]
    .map((group) => {
      const statuses = new Set(group.map((f) => f.status));
      if (statuses.size === 1) return group[0];

      const quotes = [...new Set(group.map((f) => `"${f.sourceText}"`))].join(' and ');
      const primary = group.find((f) => f.status !== 'confirmed' && f.status !== 'excluded') || group[0];
      return {
        ...primary,
        status: 'unclear',
        conflict: `The request contains differing statements about ${capitalise(primary.title.toLowerCase())}: ${quotes}.`,
      };
    })
    .sort((a, b) => a.order - b.order);
}

module.exports = { extractFindings };
