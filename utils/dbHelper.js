const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

const Operator = require('../models/Operator');
const Team = require('../models/Team');
const Vehicle = require('../models/Vehicle');
const Mission = require('../models/Mission');

let useFallback = false;
const fallbackFilePath = path.join(__dirname, '../data_fallback.json');

const initialOperators = [
  {
    _id: "60c72b2f9b1d8b22b8f1c8a1",
    name: "John Doe",
    callSign: "Spectre",
    status: "Active",
    class: "Assault",
    rank: "SSG",
    bio: "Ex-Delta Force operator specializing in high-speed urban dynamic entry and close quarters combat. Holds the base record for target acquisition speeds.",
    loadout: {
      primary: { weaponType: "ASR", weapon: "M4A1", attachments: { barrel: "Standard", muzzle: "Suppressor", magazine: "Extended", scope: "EOTech", rail: "Laser Pointer", underbarrel: "Foregrip", stock: "CTR Stock" } },
      secondary: { weaponType: "SMG", weapon: "MP7", attachments: { muzzle: "Suppressor", scope: "Red Dot" } },
      handgun: { weaponType: "HDG", weapon: "P226", attachments: { muzzle: "Suppressor" } },
      items: ["Frag Grenade", "C4 Charge", "Breaching Torch"],
      perks: ["Ballistic Resistance", "Silent Steps", "Fast Reload"],
      helmet: "FAST Bump Helmet",
      vest: "JPC Plate Carrier",
      belt: "Tactical Load Belt"
    }
  },
  {
    _id: "60c72b2f9b1d8b22b8f1c8a2",
    name: "Sarah Connor",
    callSign: "Viper",
    status: "Active",
    class: "Recon",
    rank: "SFC",
    bio: "Long-range sniper specialist with multiple successful covert penetrations. Capable of surviving in extreme environments for weeks undetected.",
    loadout: {
      primary: { weaponType: "SNR", weapon: "TAC50", attachments: { barrel: "Long Barrel", muzzle: "Muzzle Brake", magazine: "Standard", scope: "TARS101", rail: "Rangefinder", stock: "Adjustable Stock" } },
      secondary: { weaponType: "ASR", weapon: "416", attachments: { muzzle: "Suppressor", scope: "EOTech" } },
      handgun: { weaponType: "HDG", weapon: "M9", attachments: {} },
      items: ["Claymore Mine", "Sync Shot Drone", "Camo Spray"],
      perks: ["Long Range Focus", "Thermal Masking", "Sensor Jammer"],
      helmet: "Ghillie Hood",
      vest: "Ultralight Recon Vest",
      belt: "Sniper Utility Belt"
    }
  },
  {
    _id: "60c72b2f9b1d8b22b8f1c8a3",
    name: "Marcus Vance",
    callSign: "Goliath",
    status: "Active",
    class: "Support",
    rank: "MSG",
    bio: "Heavy weapons specialist and squad defender. Expert in laying down suppressive fire corridors and fortification breaches under pressure.",
    loadout: {
      primary: { weaponType: "LMG", weapon: "MK48", attachments: { magazine: "150-Round Belt", scope: "Elcan Spectre", underbarrel: "Bipod" } },
      secondary: { weaponType: "STG", weapon: "M4 Super 90", attachments: { barrel: "Short Barrel" } },
      handgun: { weaponType: "HDG", weapon: "USP45", attachments: {} },
      items: ["Heavy Frag", "Rocket Launcher", "Deployable Shield"],
      perks: ["Ballistic Armor", "Explosive Shield", "Ammo Scavenger"],
      helmet: "Heavy Ballistic Helmet",
      vest: "Defender Plate Carrier",
      belt: "Heavy Ammo Belt"
    }
  },
  {
    _id: "60c72b2f9b1d8b22b8f1c8a4",
    name: "Elena Rostova",
    callSign: "Phantom",
    status: "Active",
    class: "Recon",
    rank: "SGT",
    bio: "Electronic warfare and intelligence gatherer. Specialized in hacking security protocols, disabling radar systems, and silent infiltration.",
    loadout: {
      primary: { weaponType: "SMG", weapon: "Vector", attachments: { muzzle: "Suppressor", magazine: "Drum Mag", scope: "Red Dot", underbarrel: "Foregrip" } },
      secondary: { weaponType: "DMR", weapon: "G28", attachments: { muzzle: "Suppressor", scope: "Acog" } },
      handgun: { weaponType: "HDG", weapon: "57USG", attachments: { muzzle: "Suppressor" } },
      items: ["EMP Grenade", "Recon Drone", "Hacking Tool"],
      perks: ["Hacker Profile", "Silent Steps", "Sensor Masking"],
      helmet: "Tactical Goggles System",
      vest: "JPC Plate Carrier",
      belt: "Infiltration Belt"
    }
  },
  {
    _id: "60c72b2f9b1d8b22b8f1c8a5",
    name: "David Holt",
    callSign: "Sentinel",
    status: "Active",
    class: "Engineer",
    rank: "SSG",
    bio: "Demolitions and field fortification engineer. Expert in defusing explosive devices, operating combat drones, and structural defense planning.",
    loadout: {
      primary: { weaponType: "ASR", weapon: "ACR", attachments: { barrel: "Standard", muzzle: "Suppressor", scope: "Red Dot", underbarrel: "Grenade Launcher" } },
      secondary: { weaponType: "STG", weapon: "SASG12", attachments: { magazine: "Drum Mag" } },
      handgun: { weaponType: "HDG", weapon: "P12", attachments: {} },
      items: ["C4 Charge", "Blowtorch", "Combat Drone"],
      perks: ["Explosives Expert", "Vehicle Repair", "Faster Deploy"],
      helmet: "FAST Bump Helmet",
      vest: "Tactical Vest V2",
      belt: "Engineer Kit Belt"
    }
  },
  {
    _id: "60c72b2f9b1d8b22b8f1c8a6",
    name: "John Miller",
    callSign: "Nomad",
    status: "Wounded",
    class: "Assault",
    rank: "SFC",
    bio: "Experienced fireteam leader, injured during a high-stakes capture operation in the mountains. Recovering in the base infirmary.",
    loadout: {
      primary: { weaponType: "ASR", weapon: "M4A1", attachments: {} },
      secondary: { weaponType: "HDG", weapon: "M9", attachments: {} },
      handgun: { weaponType: "HDG", weapon: "M9", attachments: {} },
      items: ["Medkit", "Smoke Grenade"],
      perks: ["Leadership aura", "Iron Will"],
      helmet: "FAST Bump Helmet",
      vest: "JPC Plate Carrier",
      belt: "Tactical Load Belt"
    }
  },
  {
    _id: "60c72b2f9b1d8b22b8f1c8a7",
    name: "Alex Reed",
    callSign: "Spectre-B",
    status: "KIA",
    class: "Assault",
    rank: "SGT",
    bio: "Fallen operator, lost during Operation Dark Horizon. Highly decorated combat veteran, remembered as an elite team member.",
    loadout: {
      primary: { weaponType: "ASR", weapon: "M4A1", attachments: {} },
      secondary: { weaponType: "HDG", weapon: "M9", attachments: {} },
      handgun: { weaponType: "HDG", weapon: "M9", attachments: {} },
      items: [],
      perks: [],
      helmet: "",
      vest: "",
      belt: ""
    }
  }
];

const initialTeams = [
  {
    _id: "60c72b2f9b1d8b22b8f1c8b1",
    name: "Alpha Squad",
    operators: ["60c72b2f9b1d8b22b8f1c8a1", "60c72b2f9b1d8b22b8f1c8a2", "60c72b2f9b1d8b22b8f1c8a4"],
    status: "Ready",
    AO: "Wild Coast",
    posture: "Stealth"
  },
  {
    _id: "60c72b2f9b1d8b22b8f1c8b2",
    name: "Bravo Squad",
    operators: ["60c72b2f9b1d8b22b8f1c8a3", "60c72b2f9b1d8b22b8f1c8a5"],
    status: "Ready",
    AO: "Golem Island",
    posture: "Balanced"
  }
];

const initialVehicles = [
  { _id: "60c72b2f9b1d8b22b8f1c8c1", name: "Ghost APC", type: "Ground", status: "Operational", location: "Base Camp Garage" },
  { _id: "60c72b2f9b1d8b22b8f1c8c2", name: "Little Bird AH-6", type: "Air", status: "Operational", location: "Helipad Alpha" },
  { _id: "60c72b2f9b1d8b22b8f1c8c3", name: "Zodiac Tactical Rib", type: "Water", status: "Operational", location: "North Docking Bay" },
  { _id: "60c72b2f9b1d8b22b8f1c8c4", name: "Blackhawk UH-60", type: "Air", status: "Maintenance", location: "Main Hangar" }
];

function loadLocalData() {
  if (!fs.existsSync(fallbackFilePath)) {
    const data = {
      operators: initialOperators,
      teams: initialTeams,
      vehicles: initialVehicles,
      missions: []
    };
    fs.writeFileSync(fallbackFilePath, JSON.stringify(data, null, 2));
    return data;
  }
  return JSON.parse(fs.readFileSync(fallbackFilePath));
}

function saveLocalData(data) {
  fs.writeFileSync(fallbackFilePath, JSON.stringify(data, null, 2));
}

async function initDB() {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ghostrecon';
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(mongoURI, { serverSelectionTimeoutMS: 3000 });
    console.log('MongoDB connected successfully.');
  } catch (err) {
    console.warn('MongoDB connection failed. Switching to Local JSON Database Fallback.');
    console.warn('Reason:', err.message);
    useFallback = true;
    loadLocalData();
  }
}

module.exports = {
  initDB,
  isFallback: () => useFallback,
  
  // Operators
  getOperators: async () => {
    if (useFallback) {
      return loadLocalData().operators;
    }
    return await Operator.find({});
  },
  
  getOperatorById: async (id) => {
    if (useFallback) {
      return loadLocalData().operators.find(o => o._id === id);
    }
    return await Operator.findById(id);
  },
  
  createOperator: async (data) => {
    if (useFallback) {
      const db = loadLocalData();
      const newOp = { ...data, _id: new mongoose.Types.ObjectId().toString() };
      db.operators.push(newOp);
      saveLocalData(db);
      return newOp;
    }
    const op = new Operator(data);
    return await op.save();
  },
  
  updateOperator: async (id, updateData) => {
    if (useFallback) {
      const db = loadLocalData();
      const idx = db.operators.findIndex(o => o._id === id);
      if (idx !== -1) {
        db.operators[idx] = { ...db.operators[idx], ...updateData };
        saveLocalData(db);
        return db.operators[idx];
      }
      return null;
    }
    return await Operator.findByIdAndUpdate(id, updateData, { new: true });
  },

  // Teams
  getTeams: async () => {
    if (useFallback) {
      const db = loadLocalData();
      // Populate operators
      return db.teams.map(t => ({
        ...t,
        operators: t.operators.map(opId => db.operators.find(o => o._id === opId) || opId)
      }));
    }
    return await Team.find({}).populate('operators');
  },
  
  createTeam: async (data) => {
    if (useFallback) {
      const db = loadLocalData();
      const newTeam = { ...data, _id: new mongoose.Types.ObjectId().toString(), operators: data.operators || [] };
      db.teams.push(newTeam);
      saveLocalData(db);
      return newTeam;
    }
    const team = new Team(data);
    return await team.save();
  },
  
  updateTeam: async (id, updateData) => {
    if (useFallback) {
      const db = loadLocalData();
      const idx = db.teams.findIndex(t => t._id === id);
      if (idx !== -1) {
        db.teams[idx] = { ...db.teams[idx], ...updateData };
        saveLocalData(db);
        return db.teams[idx];
      }
      return null;
    }
    return await Team.findByIdAndUpdate(id, updateData, { new: true }).populate('operators');
  },

  // Vehicles
  getVehicles: async () => {
    if (useFallback) {
      return loadLocalData().vehicles;
    }
    return await Vehicle.find({});
  },
  
  updateVehicle: async (id, updateData) => {
    if (useFallback) {
      const db = loadLocalData();
      const idx = db.vehicles.findIndex(v => v._id === id);
      if (idx !== -1) {
        db.vehicles[idx] = { ...db.vehicles[idx], ...updateData };
        saveLocalData(db);
        return db.vehicles[idx];
      }
      return null;
    }
    return await Vehicle.findByIdAndUpdate(id, updateData, { new: true });
  },

  // Missions
  getMissions: async () => {
    if (useFallback) {
      return loadLocalData().missions;
    }
    return await Mission.find({});
  },
  
  getMissionById: async (id) => {
    if (useFallback) {
      return loadLocalData().missions.find(m => m._id === id);
    }
    return await Mission.findById(id);
  },
  
  createMission: async (data) => {
    if (useFallback) {
      const db = loadLocalData();
      const newMission = { ...data, _id: new mongoose.Types.ObjectId().toString(), campaignPhases: data.campaignPhases || [], phases: data.phases || [] };
      db.missions.push(newMission);
      saveLocalData(db);
      return newMission;
    }
    const m = new Mission(data);
    return await m.save();
  },
  
  updateMission: async (id, updateData) => {
    if (useFallback) {
      const db = loadLocalData();
      const idx = db.missions.findIndex(m => m._id === id);
      if (idx !== -1) {
        db.missions[idx] = { ...db.missions[idx], ...updateData };
        saveLocalData(db);
        return db.missions[idx];
      }
      return null;
    }
    return await Mission.findByIdAndUpdate(id, updateData, { new: true });
  },
  
  deleteMission: async (id) => {
    if (useFallback) {
      const db = loadLocalData();
      const idx = db.missions.findIndex(m => m._id === id);
      if (idx !== -1) {
        db.missions.splice(idx, 1);
        saveLocalData(db);
        return true;
      }
      return false;
    }
    await Mission.findByIdAndDelete(id);
    return true;
  }
};
