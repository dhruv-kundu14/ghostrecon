const mongoose = require('mongoose');

const LoadoutWeaponSchema = new mongoose.Schema({
  weaponType: { type: String, default: '' },
  weapon: { type: String, default: '' },
  attachments: {
    barrel: { type: String, default: null },
    muzzle: { type: String, default: null },
    magazine: { type: String, default: null },
    scope: { type: String, default: null },
    rail: { type: String, default: null },
    underbarrel: { type: String, default: null },
    stock: { type: String, default: null }
  }
});

const OperatorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  callSign: { type: String, required: true, unique: true },
  status: { type: String, default: 'Active', enum: ['Active', 'Injured', 'Wounded', 'KIA'] },
  class: { type: String, default: 'Assault', enum: ['Assault', 'Recon', 'Support', 'Engineer'] },
  rank: { type: String, default: 'SSG' },
  bio: { type: String, default: '' },
  loadout: {
    primary: { type: LoadoutWeaponSchema, default: () => ({}) },
    secondary: { type: LoadoutWeaponSchema, default: () => ({}) },
    handgun: { type: LoadoutWeaponSchema, default: () => ({}) },
    items: { type: [String], default: [] },
    perks: { type: [String], default: [] },
    helmet: { type: String, default: '' },
    vest: { type: String, default: '' },
    belt: { type: String, default: '' }
  }
}, { timestamps: true });

module.exports = mongoose.models.Operator || mongoose.model('Operator', OperatorSchema);
