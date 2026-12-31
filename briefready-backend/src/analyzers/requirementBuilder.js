'use strict';

const { FIELDS } = require('../rules/fields.rules');
const { WEB_KEYS, PROJECT_KEYS } = require('../rules/catalog.rules');

const TBC = 'To be confirmed';
const HIGH_CATEGORIES = new Set(['deliverable', 'page', 'functional']);

/** Turn an internal finding into the public requirement object. */
function toRequirement(finding) {
  const base = {
    title: finding.title,
    description: finding.sourceText,
    sourceText: finding.sourceText,
    status: finding.status === 'confirmed' || finding.status === 'excluded' ? 'confirmed' : 'unclear',
    priority: HIGH_CATEGORIES.has(finding.category) || finding.key === 'deadline' ? 'high' : 'medium',
    explanation: '',
  };
  const name = finding.title;

  if (finding.status === 'excluded') {
    return {
      ...base,
      title: `Exclusion: ${name}`,
      description: `${name} is excluded from the project scope`,
      explanation: `The client explicitly excludes ${name.toLowerCase()}.`,
    };
  }
  if (finding.status === 'confirmed') {
    return { ...base, explanation: `${name} is explicitly stated in the request.` };
  }
  if (finding.conflict) return { ...base, explanation: finding.conflict };
  if (finding.kind === 'uncategorised') {
    return {
      ...base,
      priority: 'medium',
      explanation: 'This phrase could not be confidently classified, so no label was assigned. Please review it with the client.',
    };
  }
  if (finding.kind === 'vague') {
    return {
      ...base,
      title: `${name}: "${finding.term}"`,
      priority: 'low',
      explanation: `"${finding.term}" is not defined in measurable terms.`,
    };
  }
  if (finding.followUp) {
    return { ...base, explanation: `A later statement ("${finding.followUp}") makes this uncertain.` };
  }
  if (finding.status === 'unclear-exclusion') {
    return { ...base, explanation: `The client has not firmly decided whether to exclude ${name.toLowerCase()}.` };
  }
  if (finding.uncertainty === '?') {
    return { ...base, explanation: `${name} is raised as a question, not confirmed.` };
  }
  if (finding.uncertainty) {
    return {
      ...base,
      explanation: `Client has not confirmed ${name.toLowerCase()} (uncertain wording: "${finding.uncertainty}").`,
    };
  }
  return { ...base, explanation: `${name} is mentioned but not specified clearly enough.` };
}

const missing = (title, description, priority, question) => ({
  title,
  description,
  sourceText: TBC,
  status: 'missing',
  priority,
  explanation: `The request does not mention ${title.toLowerCase()}.`,
  question,
});

/** Important information that nothing in the request addresses. */
function findMissing(findings) {
  const items = findings.filter((f) => f.kind === 'item');
  const has = (predicate) => items.some(predicate);
  const fieldSeen = new Set(findings.filter((f) => f.kind === 'field').map((f) => f.key));
  const result = [];

  if (!has((f) => PROJECT_KEYS.has(f.key) || f.key === 'logo')) {
    result.push(missing('Project type', 'The kind of deliverable is not stated', 'high', 'What should be delivered (website, mobile app, design work or something else)?'));
  }

  const isWeb = has((f) => WEB_KEYS.has(f.key) && f.status !== 'excluded');
  if (isWeb && !has((f) => f.category === 'page' && f.status !== 'excluded')) {
    result.push(missing('Required pages', 'The list of pages is not specified', 'high', 'Which pages are required?'));
  }
  if (!has((f) => f.category === 'functional' && f.status !== 'excluded')) {
    result.push(missing('Essential features', 'No specific features are listed', 'high', 'Which features are essential?'));
  }

  for (const field of FIELDS) {
    if (fieldSeen.has(field.key)) continue;
    // A vague style term already produces its own design question.
    if (field.key === 'design' && findings.some((f) => f.kind === 'vague' && ['modern', 'clean', 'attractive'].includes(f.key))) continue;
    result.push(missing(field.title, `${field.title} to be confirmed`, field.priority, field.question));
  }
  return result;
}

/** Build the three requirement lists with sequential ids. */
function buildRequirements(findings) {
  let counter = 0;
  const withId = (r) => ({ id: `req-${String((counter += 1)).padStart(3, '0')}`, ...r });

  const all = findings.map((f) => ({ finding: f, requirement: toRequirement(f) }));
  const confirmed = all.filter((x) => x.requirement.status === 'confirmed').map((x) => withId(x.requirement));
  const unclear = all.filter((x) => x.requirement.status === 'unclear').map((x) => withId(x.requirement));
  const missingRaw = findMissing(findings);
  const missingList = missingRaw.map(({ question, ...r }) => withId(r));

  return { confirmed, unclear, missing: missingList, missingRaw };
}

module.exports = { buildRequirements, TBC };
