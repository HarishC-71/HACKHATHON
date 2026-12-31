'use strict';

const express = require('express');
const { analyze } = require('../controllers/analyze.controller');
const { health, info } = require('../controllers/system.controller');
const { analyzeValidator } = require('../validators/analyze.validator');
const { AppError } = require('../utils/errors');

function createRouter(config) {
  const router = express.Router();

  const requireJson = (req, res, next) =>
    req.is('application/json')
      ? next()
      : next(new AppError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Content-Type must be application/json.'));

  const methodNotAllowed = (allowed) => (req, res, next) => {
    res.set('Allow', allowed);
    next(new AppError(405, 'METHOD_NOT_ALLOWED', `Use ${allowed} for this endpoint.`));
  };

  // Worst case is 6 bytes per character (\uXXXX escapes), plus room for other fields.
  const parseJson = express.json({ limit: config.maxRequestChars * 6 + 2048 });

  router
    .route('/analyze')
    .post(requireJson, parseJson, analyzeValidator(config.maxRequestChars), analyze)
    .all(methodNotAllowed('POST'));
  router.route('/health').get(health).all(methodNotAllowed('GET'));
  router.route('/info').get(info(config)).all(methodNotAllowed('GET'));

  return router;
}

module.exports = { createRouter };
