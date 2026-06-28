const mongoose = require('mongoose');

const PhaseReportSchema = new mongoose.Schema({
  phaseNumber: { type: Number },
  name: { type: String },
  province: { type: String },
  biome: { type: String },
  status: { type: String, default: 'active' }, // active, complete, pending
  report: { type: String, default: '' },
  timestamp: { type: Date, default: Date.now }
});

const CampaignPhaseSchema = new mongoose.Schema({
  id: { type: String },
  label: { type: String },
  province: { type: String },
  biome: { type: String },
  status: { type: String },
  missionTypeId: { type: String },
  location: {
    name: { type: String },
    type: { type: String },
    coordinates: { type: [Number] }
  }
});

const CourseOfActionSchema = new mongoose.Schema({
  id: { type: String },
  name: { type: String },
  posture: { type: String },
  teamSize: { type: Number },
  classes: { type: [String] },
  infiltration: {
    method: { type: String },
    timing: { type: String },
    rationale: { type: String }
  },
  approach: {
    vector: { type: String },
    movement: { type: String },
    oakoc: { type: String }
  },
  loadout: {
    primaryWeaponType: { type: String },
    camo: { type: String },
    rationale: { type: String }
  },
  execution: { type: [String] },
  contingencies: {
    compromised: { type: String },
    casualty: { type: String }
  },
  exfil: {
    method: { type: String },
    rallyPoint: { type: String },
    rationale: { type: String }
  },
  tradeoffs: { type: String }
});

const AdvisorySchema = new mongoose.Schema({
  operationName: { type: String },
  objectiveMode: { type: String },
  aoSummary: { type: String },
  weatherImpact: { type: String },
  recommendedCOA: { type: String },
  courses: { type: [CourseOfActionSchema] }
});

const GeneratorSchema = new mongoose.Schema({
  generationMode: { type: String, default: 'random' },
  selectedLocations: { type: [mongoose.Schema.Types.Mixed], default: [] },
  mapBounds: { type: [mongoose.Schema.Types.Mixed], default: null },
  imgURL: { type: String, default: '' },
  missionType: { type: String, default: '' },
  infilPoint: { type: [Number], default: null },
  exfilPoint: { type: [Number], default: null },
  rallyPoint: { type: [Number], default: null },
  infilMethod: { type: String, default: null },
  exfilMethod: { type: String, default: null },
  approachVector: { type: String, default: null }
});

const MissionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  province: { type: String, default: '' },
  biome: { type: String, default: '' },
  status: { type: String, default: 'planning', enum: ['planning', 'active', 'complete'] },
  briefingText: { type: String, default: '' },
  aiGenerated: { type: Boolean, default: false },
  campaignPhases: { type: [CampaignPhaseSchema], default: [] },
  phases: { type: [PhaseReportSchema], default: [] },
  advisory: { type: AdvisorySchema, default: null },
  generator: { type: GeneratorSchema, default: () => ({}) },
  reconReports: { type: [mongoose.Schema.Types.Mixed], default: [] },
  aar: {
    objectivesCompleted: { type: [String], default: [] },
    intelCollected: { type: String, default: '' },
    comments: { type: String, default: '' },
    filedAt: { type: Date }
  }
}, { timestamps: true });

module.exports = mongoose.models.Mission || mongoose.model('Mission', MissionSchema);
