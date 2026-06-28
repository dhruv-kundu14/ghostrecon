const Xs = ["SILENT","SHADOW","PHANTOM","GHOST","HOLLOW","DARK","BLIND","BURIED","OBSCURED","COVERT","VEILED","CLOAKED","SUNKEN","FADED","MUTED","IRON","STEEL","STONE","HARD","BRUTAL","SAVAGE","LETHAL","BROKEN","SHATTERED","FRACTURED","RAZORED","BLUNT","JAGGED","SCARRED","SCORCHED","FROZEN","ARCTIC","CRIMSON","ASHEN","PALE","GREY","BARREN","HOLLOW","COLD","DEAD","DISTANT","LOST","FALLEN","FORSAKEN","SEVERED","SWIFT","SHARP","CLEAN","PRECISE","FINAL","RAPID","SILENT","NARROW","DIRECT","CERTAIN","ABSOLUTE","TERMINAL","CRITICAL","URGENT","LAST","JUNGLE","ALPINE","COASTAL","HIGHLAND","LOWLAND","DEEP","WIDE","OPEN","REMOTE","RUGGED"];
const Qs = ["ANVIL","BLADE","LANCE","HAMMER","BOLT","ARROW","SPIKE","CHAIN","TRIGGER","ROUND","BARREL","BREACH","FUSE","CHARGE","RAIL","RIDGE","VALLEY","SUMMIT","CANYON","CRATER","MESA","DELTA","GLACIER","HOLLOW","SHORE","DUNE","MARSH","CLIFF","BASIN","PLATEAU","SENTINEL","FORTRESS","BUNKER","OUTPOST","PERIMETER","SECTOR","VECTOR","AXIS","CORRIDOR","FLANK","SALIENT","BRIDGEHEAD","FIREBASE","OVERWATCH","FOXHOLE","VEIL","SHROUD","SPECTRE","WRAITH","REAPER","TEMPEST","SERPENT","FALCON","RAVEN","WOLF","DAGGER","CROWN","THRONE","MANTLE","SIGIL","PROTOCOL","DOCTRINE","MANDATE","DECREE","VERDICT","ACCORD","CIPHER","SIGNAL","ECHO","STATIC"];

const Me = (t) => t[Math.floor(Math.random() * t.length)];

function generateOpName() {
  let s, a;
  do {
    s = Me(Xs);
    a = Me(Qs);
  } while (s === a);
  return `OPERATION ${s} ${a}`;
}

const biomesInfo = {
  "Rain Forest": {
    camo: "CADPAT / Tigerstripe",
    movement: "Low-crawl through dense undergrowth, avoid open paths",
    weatherImpact: "Heavy rain limits visibility to 50m and dampens acoustic signatures, but increases risk of slip hazards."
  },
  "Volcanic Rain Forest": {
    camo: "Dark Jungle / Charcoal Camo",
    movement: "Staged dashes between volcanic basalt pillars and giant ferns",
    weatherImpact: "High moisture and sulfuric steam limit infrared scanning efficiency."
  },
  "Volcanic Dessert": {
    camo: "Ash-Grey / Flat Dark Earth",
    movement: "Use thermal shielding; traverse volcanic trenches",
    weatherImpact: "Heat haze creates optical distortion at ranges > 150m. Dust storms restrict airborne exfil."
  },
  "High Cliffs": {
    camo: "Slate Grey / Alpine",
    movement: "Rappel descent, traverse along cliff-face crevices",
    weatherImpact: "High wind gusts (+45 knots) prevent drone operations and increase rope insertion danger."
  },
  "Salt Marsh": {
    camo: "Olive Drab / Amphibious Reed",
    movement: "Wading crawl, keeping weapons above water line",
    weatherImpact: "Water reflection increases visual detection during daylight. High salinity affects electronics."
  },
  "High Thundra": {
    camo: "Snow MultiCam / Winter",
    movement: "Snowshoe advance, using snow ridges for defilade",
    weatherImpact: "Sub-zero temperatures decrease battery life by 50%. Heavy snow covers footprint tracks."
  },
  "Fjordlands": {
    camo: "Maritime Blue / Grey",
    movement: "Amphibious insertion, rock-climb ascending vectors",
    weatherImpact: "DENSE fog reduces optical range to 10m. Maritime navigation radar heavily degraded."
  },
  "Rain Shadows": {
    camo: "Desert Tan / Dry Brush",
    movement: "Arid gulley running, low thermal profiles",
    weatherImpact: "High daylight heat index, clear skies maximize satellite detection window."
  },
  "Mead Lands": {
    camo: "MultiCam / Grassland",
    movement: "Leap-frog bounding through tall grass",
    weatherImpact: "Mild wind; dry grass increases acoustic rustle. Thermal signatures are sharp and clear."
  },
  "Meadow Lands and Urban City": {
    camo: "Urban Digital / Grey",
    movement: "Close Quarters Battle (CQB) protocols, structural hopping",
    weatherImpact: "Urban shadows create deep blindspots. Concrete retains daytime heat, masking thermal signatures."
  }
};

function generateOPORD(name, province, biome, missionType, locations = []) {
  const biomeDetails = biomesInfo[biome] || {
    camo: "MultiCam / Standard Neutral",
    movement: "Cautious bounding overwatch",
    weatherImpact: "Standard environmental friction applies."
  };
  
  const locNames = locations.map(l => l.name || l).join(', ') || 'Unmapped Coordinate';
  
  return [
    `MISSION INTENT: Deploy tactical operators to ${province} (${biome}) to conduct a ${missionType.replace('_', ' ').toUpperCase()} operation at location: [${locNames}].`,
    `AREA OF OPERATIONS: The target AO is situated in ${province}. Terrain characteristics conform to ${biome} with typical tactical challenges.`,
    `ASSET STATUS: Elite teams are prepped. Communication links established via secure satellite.`,
    `RULES OF ENGAGEMENT: Fire only when fired upon, or when high-value target (HVT) acquisition is confirmed. Collateral damage must be minimized.`,
    `INFILTRATION: Low-altitude helicopter parachute drop or maritime insertion depending on selected COA.`,
    `EXFILTRATION: Air transport extraction from designated LZ or water craft rendezvous.`,
    `RALLY POINT: Grid Coordinate Delta-Echo-9, local high ground.`,
    `ENVIRONMENTAL CONDITIONS: ${biomeDetails.weatherImpact}`,
    `COMMANDER'S INTENT: Secure target objective and exit the AO undetected. Avoid engaging non-essential hostile patrols.`
  ].join('\n\n');
}

function generateCOAs(opName, province, biome, missionType, locations = []) {
  const biomeDetails = biomesInfo[biome] || {
    camo: "MultiCam / Standard Neutral",
    movement: "Cautious bounding overwatch",
    weatherImpact: "Standard environmental friction applies."
  };
  
  const locName = locations[0]?.name || locations[0] || 'Target Area';

  return [
    {
      id: "coa_1",
      name: "Operation Quiet Shadow",
      posture: "stealth",
      teamSize: 4,
      classes: ["Recon", "Assault", "Assault", "Engineer"],
      infiltration: {
        method: "HALO Parachute Drop",
        timing: "0200 Hours (Night Ops)",
        rationale: "Minimizes detection by radar and ground forces under cover of darkness."
      },
      approach: {
        vector: "North-West Ridge",
        movement: "Low-profile crouch walk, maximum use of shadow and local vegetation.",
        oakoc: "High vegetation density offers excellent cover, but limits speed to 1.5 km/h."
      },
      loadout: {
        primaryWeaponType: "Suppressed Submachine Guns / DMRs",
        camo: biomeDetails.camo,
        rationale: "Suppressed weapons prevent acoustic alerts. Camo is optimized for local foliage."
      },
      execution: [
        "Infiltrate at Drop Zone Sierra.",
        "Move along the North-West vector avoiding active radar stations.",
        "Perform reconnaissance and tag security loops.",
        "Execute silent takedown of sentries near target console.",
        "Retrieve intel / secure asset.",
        "Exfiltrate to LZ Ghost via secondary vector."
      ],
      contingencies: {
        compromised: "Deploy smoke screens and fallback to secondary rally point.",
        casualty: "Apply rapid trauma packing; buddy-carry to extraction zone."
      },
      exfil: {
        method: "Tactical Rib Boat rendezvous",
        rallyPoint: "Coastal Grid 42-X",
        rationale: "Flee via waterway to bypass inland ground blockades."
      },
      tradeoffs: "High stealth and zero alarm risk, but slow execution speed and weak fire support."
    },
    {
      id: "coa_2",
      name: "Operation Ground Strike",
      posture: "balanced",
      teamSize: 6,
      classes: ["Assault", "Assault", "Support", "Recon", "Engineer", "Support"],
      infiltration: {
        method: "All-Terrain Ground Vehicle",
        timing: "0530 Hours (Dawn)",
        rationale: "Utilizes twilight shadows while providing rapid mobility into the outer perimeter."
      },
      approach: {
        vector: "Main Southern Road System",
        movement: "High-speed vehicular dash to outer wall, followed by bounding fireteams.",
        oakoc: "Open road allows fast travel but exposes vectors to perimeter towers."
      },
      loadout: {
        primaryWeaponType: "Assault Rifles / Light Machine Guns",
        camo: "MultiCam / Olive Drab",
        rationale: "Standard issue provides optimal mid-range accuracy and ammunition capacity."
      },
      execution: [
        "Drive to outer perimeter check-point.",
        "Dismount and establish support fireteam at high ground.",
        "Assault fireteam breaches secondary gates.",
        "Secure objective point.",
        "Load asset onto transport truck.",
        "Exfiltrate via primary road grid."
      ],
      contingencies: {
        compromised: "Call in vehicle-mounted turret support to lay suppressing fire.",
        casualty: "Load casualty onto transport truck immediately for field triage."
      },
      exfil: {
        method: "Armored Transport Truck",
        rallyPoint: "Crossroads Delta",
        rationale: "Heavily armored vehicle protects team from small arms fire during exit."
      },
      tradeoffs: "Good flexibility and decent firepower, but vehicle noise gives early warning to defenders."
    },
    {
      id: "coa_3",
      name: "Operation Thunder Strike",
      posture: "aggressive",
      teamSize: 8,
      classes: ["Assault", "Assault", "Support", "Support", "Engineer", "Engineer", "Assault", "Recon"],
      infiltration: {
        method: "Low-Flying Transport Helicopter",
        timing: "1200 Hours (Midday)",
        rationale: "Fast deployment directly onto target rooftops, utilizing shock and awe."
      },
      approach: {
        vector: "Direct Overhead Descent",
        movement: "Fast-rope deployment from heli, dynamic breach of entryway structures.",
        oakoc: "Instant access to inner ring, but helicopters are highly vulnerable to RPG/SAM threats."
      },
      loadout: {
        primaryWeaponType: "Heavy Rifles / Shotguns / Grenade Launchers",
        camo: "High-Impact Tactical Black Armor",
        rationale: "Maximum ballistic protection overrides visual concealment needs."
      },
      execution: [
        "Fast-rope onto central compound roof.",
        "Breach ceiling skylights using explosive charges.",
        "Establish immediate 360-degree suppressive base of fire.",
        "Neutralize all active defenders in immediate vicinity.",
        "Secure asset / eliminate HVT.",
        "Signal extraction heli to hover and extract immediately via winch."
      ],
      contingencies: {
        compromised: "Initiate heavy explosive bombardment; fall back to armored vehicle rendezvous.",
        casualty: "Helicopter winch priority evacuation for critical units."
      },
      exfil: {
        method: "Heavy Lift Helicopter winch",
        rallyPoint: "Helipad Roof Alpha",
        rationale: "Direct extraction from the point of assault saves crucial seconds."
      },
      tradeoffs: "Maximum shock value and absolute firepower, but high risk of team casualties and no stealth advantage."
    }
  ];
}

module.exports = {
  generateOpName,
  generateOPORD,
  generateCOAs
};
