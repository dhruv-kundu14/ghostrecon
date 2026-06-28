const mongoose = require('mongoose');

const VehicleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, required: true, enum: ['Ground', 'Air', 'Water'] },
  status: { type: String, default: 'Operational', enum: ['Operational', 'Maintenance', 'Damaged'] },
  location: { type: String, default: 'Base Camp' }
}, { timestamps: true });

module.exports = mongoose.models.Vehicle || mongoose.model('Vehicle', VehicleSchema);
