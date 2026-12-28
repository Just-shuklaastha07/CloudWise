const mongoose = require('mongoose');

const scenarioSchema = new mongoose.Schema({
  scenarioName: { type: String, required: true, trim: true },
  workload: { type: mongoose.Schema.Types.Mixed, required: true },
  recommendations: { type: mongoose.Schema.Types.Mixed, required: true },
  costBreakdown: { type: mongoose.Schema.Types.Mixed, required: true },
  elasticityResults: { type: mongoose.Schema.Types.Mixed, required: true },
  configurationVersion: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.models.Scenario || mongoose.model('Scenario', scenarioSchema);
