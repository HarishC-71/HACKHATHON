'use strict';

const { AppError } = require('../utils/errors');

const notFound = (req, res, next) => next(new AppError(404, 'NOT_FOUND', 'Endpoint not found.'));

/** Parser errors can quote the request body, so only fixed messages are used. */
const PARSER_ERRORS = {
  'entity.parse.failed': [400, 'INVALID_JSON', 'Request body is not valid JSON.'],
  'entity.too.large': [413, 'PAYLOAD_TOO_LARGE', 'Request body is too large.'],
  'encoding.unsupported': [415, 'UNSUPPORTED_MEDIA_TYPE', 'Unsupported content encoding.'],
  'charset.unsupported': [415, 'UNSUPPORTED_MEDIA_TYPE', 'Unsupported charset.'],
};

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let status = 500;
  let code = 'INTERNAL_ERROR';
  let message = 'Something went wrong. Please try again.';
  let details;

  if (err instanceof AppError) {
    ({ status, code, message, details } = err);
  } else if (PARSER_ERRORS[err.type]) {
    [status, code, message] = PARSER_ERRORS[err.type];
  } else if (err.status >= 400 && err.status < 500) {
    [status, code, message] = [err.status, 'BAD_REQUEST', 'The request could not be processed.'];
  }

  if (status >= 500) {
    // Error type and code location only: messages may contain client text.
    const location = (err.stack || '').split('\n').find((l) => l.trim().startsWith('at '));
    console.error(`[error] ${req.method} ${req.path} ${err.name} ${location ? location.trim() : ''}`);
  }

  res.status(status).json({ success: false, error: { code, message, ...(details && { details }) } });
}

module.exports = { notFound, errorHandler };
