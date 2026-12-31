'use strict';

const { extractFindings } = require('../analyzers/requirementExtractor');
const { buildRequirements } = require('../analyzers/requirementBuilder');
const { generateQuestions } = require('../analyzers/questionGenerator');
const { generateBrief, listDeliverables, generateSummary } = require('../analyzers/briefGenerator');

/** Pure function: no storage, no logging, no network. */
function analyzeRequest({ requestText, projectName }) {
  const findings = extractFindings(requestText);
  const { confirmed, unclear, missing, missingRaw } = buildRequirements(findings);
  const requirements = { confirmed, unclear, missing };

  return {
    originalRequest: requestText,
    summary: generateSummary(findings, requirements),
    requirements,
    deliverables: listDeliverables(findings),
    questions: generateQuestions(findings, missingRaw),
    generatedBrief: generateBrief(findings, projectName),
  };
}

module.exports = { analyzeRequest };
