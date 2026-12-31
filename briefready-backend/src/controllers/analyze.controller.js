'use strict';

const { analyzeRequest } = require('../services/analysis.service');

function analyze(req, res) {
  const { requestText, projectName } = req.body;
  res.status(200).json({ success: true, data: analyzeRequest({ requestText, projectName }) });
}

module.exports = { analyze };
