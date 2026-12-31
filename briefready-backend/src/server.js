'use strict';

const { loadConfig } = require('./config/env');
const { createApp } = require('./app');

const config = loadConfig();

if (config.nodeEnv === 'production' && config.corsOrigins.length === 0) {
  console.warn('CORS_ORIGIN is not set: browsers on other origins will be blocked.');
}

const server = createApp(config).listen(config.port, () => {
  console.log(`BriefReady API listening on port ${config.port}`);
});

server.on('error', (error) => {
  console.error(`Could not start server: ${error.code || error.message}`);
  process.exit(1);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
