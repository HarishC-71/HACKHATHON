'use strict';

const { FIELDS } = require('../rules/fields.rules');
const { VAGUE_TERMS } = require('../rules/vagueness.rules');

const fieldByKey = new Map(FIELDS.map((f) => [f.key, f]));
const vagueByKey = new Map(VAGUE_TERMS.map((v) => [v.key, v]));
const lowerTitle = (t) => (/^[A-Z]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));

function questionFor(f) {
  if (f.kind === 'vague') {
    const vague = vagueByKey.get(f.key);
    return [vague.priority, vague.question];
  }
  if (f.kind === 'field') {
    const field = fieldByKey.get(f.key);
    return [field.priority, `${field.unclearQuestion} The request says: "${f.sourceText}".`];
  }
  if (f.kind === 'uncategorised') {
    return ['medium', `Could you clarify what you need by "${f.sourceText}"?`];
  }
  if (f.conflict) {
    return ['high', `The request says different things about ${lowerTitle(f.title)}. Which is correct?`];
  }
  if (f.status === 'unclear-exclusion') {
    return ['high', `Should ${lowerTitle(f.title)} be excluded from this project?`];
  }
  return ['high', `Should ${lowerTitle(f.title)} be included in this project?`];
}

/** Questions come only from unclear and missing information, without duplicates. */
function generateQuestions(findings, missingRaw) {
  const questions = { high: [], medium: [], low: [] };
  const seen = new Set();

  const push = (priority, question) => {
    const signature = question.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (seen.has(signature)) return;
    seen.add(signature);
    questions[priority].push(question);
  };

  for (const f of findings) {
    if (f.status === 'confirmed' || f.status === 'excluded') continue;
    // Budget wording such as "affordable" is already covered by the budget field.
    if (f.kind === 'vague' && f.key === 'cheap' && findings.some((x) => x.key === 'budget')) continue;
    push(...questionFor(f));
  }
  for (const m of missingRaw) push(m.priority, m.question);

  return questions;
}

module.exports = { generateQuestions };
