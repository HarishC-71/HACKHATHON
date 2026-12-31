'use strict';

const { PROJECT_KEYS } = require('../rules/catalog.rules');
const { TBC } = require('./requirementBuilder');

const orTbc = (list) => (list.length ? list : [TBC]);
const unique = (list) => [...new Set(list)];

/** Uses confirmed findings only. Anything else is "To be confirmed". */
function generateBrief(findings, projectName) {
  const confirmed = findings.filter((f) => f.status === 'confirmed');
  const excluded = findings.filter((f) => f.status === 'excluded');
  const titles = (categories) =>
    unique(confirmed.filter((f) => categories.includes(f.category)).map((f) => f.title));
  const sourcesOf = (key) =>
    confirmed.filter((f) => f.kind === 'field' && f.key === key).map((f) => f.sourceText);

  const scope = titles(['deliverable', 'page', 'functional', 'design', 'technical']);
  const exclusions = unique(excluded.map((f) => f.title));

  const overviewParts = [];
  if (scope.length) overviewParts.push(`Confirmed scope: ${scope.join(', ')}.`);
  if (exclusions.length) overviewParts.push(`Explicitly excluded: ${exclusions.join(', ')}.`);
  const overview = overviewParts.length
    ? `${projectName ? `${projectName}. ` : ''}${overviewParts.join(' ')}`
    : TBC;

  return {
    overview,
    objectives: orTbc(confirmed.filter((f) => f.kind === 'objective').map((f) => f.sourceText)),
    deliverables: orTbc(titles(['deliverable', 'page'])),
    functionalRequirements: orTbc([...titles(['functional']), ...exclusions.map((t) => `Excluded: ${t}`)]),
    designRequirements: orTbc(titles(['design'])),
    technicalRequirements: orTbc(titles(['technical'])),
    timeline: sourcesOf('deadline').join('; ') || TBC,
    contentResponsibilities: sourcesOf('content').join('; ') || TBC,
    acceptanceCriteria: sourcesOf('acceptance').join('; ') || TBC,
  };
}

function listDeliverables(findings) {
  return unique(
    findings
      .filter((f) => f.status === 'confirmed' && ['deliverable', 'page', 'functional'].includes(f.category))
      .map((f) => f.title)
  );
}

function generateSummary(findings, requirements) {
  const project = findings.find((f) => f.status === 'confirmed' && PROJECT_KEYS.has(f.key));
  const label = project ? project.title.replace(/ development$/, '') : 'Project';
  const open = requirements.unclear.length + requirements.missing.length;
  return `${label}${project ? ' project' : ''} ${open ? 'requiring clarification' : 'with no open items detected'}.`;
}

module.exports = { generateBrief, listDeliverables, generateSummary };
