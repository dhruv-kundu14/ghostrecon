const mongoose = require('mongoose');

const TeamSchema = new mongoose.Schema({
  name: { type: String, required: true },
  operators: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Operator' }],
  status: { type: String, default: 'Standby', enum: ['Ready', 'Deployed', 'Standby'] },
  AO: { type: String, default: '' },
  posture: { type: String, default: 'Balanced', enum: ['Stealth', 'Balanced', 'Aggressive'] }
}, { timestamps: true });

module.exports = mongoose.models.Team || mongoose.model('Team', TeamSchema);
