'use strict';

const { body, validationResult } = require('express-validator');
const { AppError } = require('../utils/errors');

// Control characters other than tab, line feed and carriage return mean binary data.
const BINARY = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/;

function analyzeValidator(maxChars) {
  return [
    body('requestText')
      .exists({ values: 'null' })
      .withMessage('requestText is required.')
      .bail()
      .isString()
      .withMessage('requestText must be a string.')
      .bail()
      .custom((v) => v.trim().length > 0)
      .withMessage('requestText must not be empty or whitespace only.')
      .bail()
      .custom((v) => v.length <= maxChars)
      .withMessage(`requestText must not exceed ${maxChars} characters.`)
      .bail()
      .custom((v) => !BINARY.test(v))
      .withMessage('requestText must be plain text.'),
    body('projectName')
      .optional({ values: 'null' })
      .isString()
      .withMessage('projectName must be a string.')
      .bail()
      .trim()
      .isLength({ max: 120 })
      .withMessage('projectName must not exceed 120 characters.'),
    (req, res, next) => {
      const result = validationResult(req);
      if (result.isEmpty()) return next();

      // Never echo submitted values back in errors.
      const details = result.array().map((e) => ({ field: e.path, message: e.msg }));
      const tooLong = details.some((d) => d.field === 'requestText' && d.message.includes('exceed'));
      return next(
        new AppError(tooLong ? 413 : 400, tooLong ? 'REQUEST_TOO_LONG' : 'VALIDATION_ERROR', details[0].message, details)
      );
    },
  ];
}

module.exports = { analyzeValidator };
