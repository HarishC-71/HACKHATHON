'use strict';

const { version } = require('../../package.json');

const health = (req, res) => {
  res.json({ success: true, data: { status: 'ok', uptimeSeconds: Math.round(process.uptime()) } });
};

const info = (config) => (req, res) => {
  res.json({
    success: true,
    data: {
      name: 'BriefReady API',
      tagline: 'From vague requests to clear project briefs.',
      version,
      engine: 'rule-based',
      usesExternalAI: false,
      storesRequests: false,
      maxRequestChars: config.maxRequestChars,
      endpoints: ['POST /api/analyze', 'GET /api/health', 'GET /api/info'],
    },
  });
};

module.exports = { health, info };
