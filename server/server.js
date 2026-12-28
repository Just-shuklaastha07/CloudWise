require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const fs = require('fs');
const path = require('path');
const config = require('./config/cloudConfig');
const { connectDatabase } = require('./config/db');
const { validateWorkload } = require('./utils/validation');
const { recommend } = require('./services/recommendationService');
const { calculateCost } = require('./services/costService');
const { simulate } = require('./services/elasticityService');
const { optimizeMixedPlan } = require('./services/optimizationService');
const { calculateBreakEven } = require('./services/breakEvenService');
const Scenario = require('./models/Scenario');
const { notFound, errorHandler } = require('./middleware/errors');

const app = express();
app.use(helmet());
app.use(express.json({ limit: '100kb' }));
app.use(cors({ origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',').map((item) => item.trim()) : true }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: 'draft-7', legacyHeaders: false }));

function validateBody(req, res, next) {
  const errors = validateWorkload(req.body);
  if (errors.length) return res.status(400).json({ success: false, errors });
  next();
}

function localCommit() {
  try {
    return require('child_process')
      .execFileSync('git', ['rev-parse', '--verify', '--short=7', 'HEAD'], {
        cwd: path.resolve(__dirname, '..'),
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      })
      .trim();
  } catch {
    return 'local-development';
  }
}

app.get('/health', (req, res) => {
  const configuredCommit = process.env.RENDER_GIT_COMMIT || process.env.GIT_COMMIT;
  const commit = configuredCommit || localCommit();
  const responseCommit = commit === 'local-development' ? commit : String(commit).slice(0, 7);
  res.json({ roll_no: process.env.ROLL_NO || '', problem: 2, commit: responseCommit });
});

app.get('/api/config', (req, res) => res.json({ success: true, data: config }));

app.post('/api/estimate', validateBody, (req, res) => {
  res.json({ success: true, data: calculateCost(req.body) });
});

app.post('/api/recommend', validateBody, (req, res) => {
  res.json({ success: true, data: recommend(req.body) });
});

app.post('/api/simulate', validateBody, (req, res) => {
  const vmKey = req.body.vmKey || 'small';
  res.json({ success: true, data: simulate(req.body, vmKey, Boolean(req.body.steadyState)) });
});

app.post('/api/optimize', validateBody, (req, res) => {
  res.json({ success: true, data: optimizeMixedPlan(req.body) });
});

app.post('/api/break-even', (req, res) => {
  const { monthlyCloudCost, months = 36, replacementCost = 0 } = req.body;
  try {
    res.json({ success: true, data: calculateBreakEven({ monthlyCloudCost, months, replacementCost }) });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

app.post('/api/scenarios', validateBody, async (req, res, next) => {
  if (mongooseReady() === false) return res.status(503).json({ success: false, error: 'MongoDB is not configured. The scenario could not be saved.' });
  try {
    const recommendations = recommend(req.body);
    const costBreakdown = calculateCost(req.body);
    const elasticityResults = simulate(req.body, req.body.vmKey || 'small');
    const scenario = await Scenario.create({
      scenarioName: req.body.scenarioName,
      workload: req.body,
      recommendations,
      costBreakdown,
      elasticityResults,
      configurationVersion: config.configVersion,
    });

    app.post('/api/scenarios/:id/duplicate', async (req, res, next) => {
      if (!mongooseReady()) return res.status(503).json({ success: false, error: 'MongoDB is unavailable.' });
      if (!/^[0-9a-fA-F]{24}$/.test(req.params.id)) return res.status(400).json({ success: false, error: 'Invalid scenario ID' });
      try {
        const original = await Scenario.findById(req.params.id);
        if (!original) return res.status(404).json({ success: false, error: 'Scenario not found' });
        const copy = await Scenario.create({
          scenarioName: `${original.scenarioName} (Copy)`,
          workload: original.workload,
          recommendations: original.recommendations,
          costBreakdown: original.costBreakdown,
          elasticityResults: original.elasticityResults,
          configurationVersion: original.configurationVersion,
        });
        res.status(201).json({ success: true, data: copy, shareUrl: `/scenario/${copy._id}` });
      } catch (error) { next(error); }
    });
    res.status(201).json({ success: true, data: scenario, shareUrl: `/scenario/${scenario._id}` });
  } catch (error) {
    next(error);
  }
});

function mongooseReady() {
  return require('mongoose').connection.readyState === 1;
}

app.get('/api/scenarios', async (req, res, next) => {
  if (!mongooseReady()) return res.status(503).json({ success: false, error: 'MongoDB is unavailable.' });
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const query = search ? { scenarioName: { $regex: search, $options: 'i' } } : {};
    const scenarios = await Scenario.find(query).sort({ updatedAt: -1 }).limit(100);
    res.json({ success: true, data: scenarios });
  } catch (error) { next(error); }
});

app.get('/api/scenarios/:id', async (req, res, next) => {
  if (!/^[0-9a-fA-F]{24}$/.test(req.params.id)) return res.status(400).json({ success: false, error: 'Invalid scenario ID' });
  if (!mongooseReady()) return res.status(503).json({ success: false, error: 'MongoDB is unavailable.' });
  try {
    const scenario = await Scenario.findById(req.params.id);
    if (!scenario) return res.status(404).json({ success: false, error: 'Scenario not found' });
    res.json({ success: true, data: scenario });
  } catch (error) { next(error); }
});

app.post('/api/compare', async (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length !== 2 || ids.some((id) => !/^[0-9a-fA-F]{24}$/.test(id))) {
    return res.status(400).json({ success: false, error: 'Exactly two valid scenario IDs are required' });
  }
  if (!mongooseReady()) return res.status(503).json({ success: false, error: 'MongoDB is unavailable.' });
  const scenarios = await Scenario.find({ _id: { $in: ids } });
  if (scenarios.length !== 2) return res.status(404).json({ success: false, error: 'One or both scenarios were not found' });
  res.json({ success: true, data: scenarios });
});

app.post('/api/ai/parse-workload', (req, res) => {
  const text = String(req.body.text || '').toLowerCase();
  const users = Number(text.match(/(\d[\d,]*)\s*(users|students)/)?.[1]?.replace(/,/g, '')) || 1;
  const storageGB = Number(text.match(/(\d[\d,]*)\s*(gb|g)\s*(storage)/)?.[1]?.replace(/,/g, '')) || 0;
  const dataOutGB = Number(text.match(/(\d[\d,]*)\s*(gb|g).*?(outbound|transfer)/)?.[1]?.replace(/,/g, '')) || 0;
  const needsOSControl = /operating system|os-level|root access|kernel/.test(text);
  const dataMustStayOnCampus = /campus|on-prem|stay.*on.*campus|data.*stay/.test(text);
  res.json({ success: true, data: { users, storageGB, dataOutGB, needsOSControl, dataMustStayOnCampus } });
});

app.use(notFound);
app.use(errorHandler);

async function start() {
  if (process.env.MONGODB_URI) {
    try { await connectDatabase(); } catch (error) { console.error('MongoDB connection failed:', error.message); }
  }
  const port = process.env.PORT || 5000;
  if (require.main === module) app.listen(port, '0.0.0.0', () => console.log(`CloudWise API listening on port ${port}`));
}
start();

module.exports = app;
