const mongoose = require('mongoose');
const Operator = require('../models/Operator');
const Team = require('../models/Team');
const Vehicle = require('../models/Vehicle');
const Mission = require('../models/Mission');
require('dotenv').config();

const initialOperators = [
  {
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

const initialVehicles = [
  { name: "Ghost APC", type: "Ground", status: "Operational", location: "Base Camp Garage" },
  { name: "Little Bird AH-6", type: "Air", status: "Operational", location: "Helipad Alpha" },
  { name: "Zodiac Tactical Rib", type: "Water", status: "Operational", location: "North Docking Bay" },
  { name: "Blackhawk UH-60", type: "Air", status: "Maintenance", location: "Main Hangar" }
];

async function seedDatabase() {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ghostrecon';
  
  console.log('Connecting to database...');
  try {
    await mongoose.connect(mongoURI);
    console.log('Database connected. Clearing existing collections...');
    
    await Operator.deleteMany({});
    await Team.deleteMany({});
    await Vehicle.deleteMany({});
    await Mission.deleteMany({});
    
    console.log('Inserting initial operators...');
    const ops = await Operator.insertMany(initialOperators);
    console.log(`Inserted ${ops.length} operators.`);
    
    console.log('Creating default teams...');
    const alphaTeam = new Team({
      name: "Alpha Squad",
      operators: [ops[0]._id, ops[1]._id, ops[3]._id], // Spectre, Viper, Phantom
      status: "Ready",
      AO: "Wild Coast",
      posture: "Stealth"
    });
    
    const bravoTeam = new Team({
      name: "Bravo Squad",
      operators: [ops[2]._id, ops[4]._id], // Goliath, Sentinel
      status: "Ready",
      AO: "Golem Island",
      posture: "Balanced"
    });
    
    await alphaTeam.save();
    await bravoTeam.save();
    console.log('Created default teams (Alpha Squad, Bravo Squad).');
    
    console.log('Inserting initial vehicles...');
    await Vehicle.insertMany(initialVehicles);
    console.log('Created vehicles.');
    
    console.log('Database seeding completed successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
