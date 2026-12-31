'use strict';

require('dotenv').config({ quiet: true });

function positiveInt(value, fallback) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}

function loadConfig(env = process.env) {
  const nodeEnv = env.NODE_ENV || 'development';
  const defaultOrigin = nodeEnv === 'production' ? '' : 'http://localhost:5173';

  return {
    nodeEnv,
    port: positiveInt(env.PORT, 4000),
    corsOrigins: (env.CORS_ORIGIN || defaultOrigin)
      .split(',')
      .map((o) => o.trim().replace(/\/+$/, ''))
      .filter(Boolean),
    maxRequestChars: positiveInt(env.MAX_REQUEST_CHARS, 10000),
    enforceHttps: env.ENFORCE_HTTPS === 'true',
  };
}

module.exports = { loadConfig };
