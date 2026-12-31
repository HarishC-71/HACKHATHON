'use strict';

const express = require('express');
const cors = require('cors');
const { loadConfig } = require('./config/env');
const { createRouter } = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { AppError } = require('./utils/errors');

function createApp(config = loadConfig()) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1); // TLS is terminated by the hosting platform's proxy

  app.use((req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
      'Cache-Control': 'no-store',
    });
    if (config.nodeEnv === 'production') res.set('Strict-Transport-Security', 'max-age=31536000');
    next();
  });

  app.use(cors({ origin: config.corsOrigins, methods: ['GET', 'POST'], allowedHeaders: ['Content-Type'] }));

  if (config.enforceHttps) {
    app.use((req, res, next) =>
      req.secure || req.path === '/api/health'
        ? next()
        : next(new AppError(403, 'HTTPS_REQUIRED', 'HTTPS is required.'))
    );
  }

  app.use('/api', createRouter(config));
  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
