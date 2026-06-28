const express = require('express');
const cors = require('cors');
require('dotenv').config();

const db = require('./utils/dbHelper');
const generator = require('./utils/generator');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Initialize Database
db.initDB();

// 1. Mission Endpoints
app.get('/api/missions', async (req, res) => {
  try {
    const list = await db.getMissions();
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/missions/:id', async (req, res) => {
  try {
    const mission = await db.getMissionById(req.params.id);
    if (!mission) return res.status(404).json({ error: 'Mission not found' });
    res.json(mission);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/missions', async (req, res) => {
  try {
    const name = req.body.name || generator.generateOpName();
    const newMission = await db.createMission({
      name,
      status: 'planning',
      aiGenerated: false,
      generator: {
        generationMode: 'random',
        selectedLocations: [],
        mapBounds: null,
        imgURL: ''
      }
    });
    res.status(201).json(newMission);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Generator Settings (Locations, Bounds, Map, etc.)
app.patch('/api/missions/:id/generator', async (req, res) => {
  try {
    const { generator: genData, province, biome } = req.body;
    const mission = await db.getMissionById(req.params.id);
    if (!mission) return res.status(404).json({ error: 'Mission not found' });

    const updatedGen = { ...mission.generator, ...genData };
    const update = {
      generator: updatedGen,
      province: province || mission.province,
      biome: biome || mission.biome
    };
    
    const updatedMission = await db.updateMission(req.params.id, update);
    res.json(updatedMission);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update briefing order details (OPORD text)
app.patch('/api/missions/:id/briefing', async (req, res) => {
  try {
    const { briefingText } = req.body;
    const updatedMission = await db.updateMission(req.params.id, { briefingText });
    res.json(updatedMission);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Generate AI Tactical Advisory and OPORD / COAs
app.post('/api/missions/:id/generate-ai', async (req, res) => {
  try {
    const { province, biome, objectiveMode, generationMode, infilMethod, exfilMethod, selectedLocations } = req.body;
    const mission = await db.getMissionById(req.params.id);
    if (!mission) return res.status(404).json({ error: 'Mission not found' });

    const opName = mission.name;
    const locations = selectedLocations || [];

    // Weather simulation
    const weatherConditions = ["cloudless", "sunshine", "overcast", "precipitation", "storm"];
    const atmosphere = weatherConditions[Math.floor(Math.random() * weatherConditions.length)];
    
    // Generate text details
    const briefingText = generator.generateOPORD(opName, province, biome, objectiveMode || 'exploration', locations);
    const coas = generator.generateCOAs(opName, province, biome, objectiveMode || 'exploration', locations);
    
    const advisory = {
      operationName: opName,
      objectiveMode: objectiveMode || 'ao_exploration',
      aoSummary: `A comprehensive sweep of the designated ${biome} biome in the ${province} sector. Hostile presence is estimated to be moderate. Objective locations have been mapped and loaded onto terminal maps.`,
      weatherImpact: `Simulated weather: ${atmosphere.toUpperCase()}. Ground tracking and visual recognition indices are affected accordingly. Air assets face moderate atmospheric headwinds.`,
      recommendedCOA: 'coa_1', // Stealth recommended
      courses: coas
    };

    const campaignPhases = coas.map((coa, index) => ({
      id: coa.id,
      label: coa.name,
      province,
      biome,
      status: index === 0 ? 'active' : 'pending',
      missionTypeId: objectiveMode || 'direct_action',
      location: locations[0] || { name: 'Main Objective Area', type: 'poi', coordinates: [-10, 10] }
    }));

    const update = {
      province,
      biome,
      aiGenerated: true,
      briefingText,
      advisory,
      campaignPhases,
      generator: {
        generationMode: generationMode || 'ai',
        selectedLocations: locations,
        imgURL: '/img/Ghosts.png',
        infilMethod: infilMethod || 'HALO',
        exfilMethod: exfilMethod || 'Rib Boat'
      }
    };

    const updatedMission = await db.updateMission(req.params.id, update);
    res.json(updatedMission);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Append Mission Phase log
app.post('/api/missions/:id/phases', async (req, res) => {
  try {
    const { phaseNumber, name, province, biome, report } = req.body;
    const mission = await db.getMissionById(req.params.id);
    if (!mission) return res.status(404).json({ error: 'Mission not found' });

    const newPhase = {
      phaseNumber,
      name,
      province,
      biome,
      report,
      status: 'complete',
      timestamp: new Date()
    };

    const phases = [...(mission.phases || []), newPhase];
    
    // Toggle active phase in campaign phases
    let campaignPhases = [...(mission.campaignPhases || [])];
    if (campaignPhases.length > 0) {
      const activeIdx = campaignPhases.findIndex(p => p.status === 'active');
      if (activeIdx !== -1) {
        campaignPhases[activeIdx].status = 'complete';
        if (activeIdx + 1 < campaignPhases.length) {
          campaignPhases[activeIdx + 1].status = 'active';
        }
      }
    }

    const update = {
      phases,
      campaignPhases,
      status: campaignPhases.every(p => p.status === 'complete') ? 'complete' : 'active'
    };

    const updatedMission = await db.updateMission(req.params.id, update);
    res.json(updatedMission);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Save After Action Report (AAR)
app.post('/api/missions/:id/aar', async (req, res) => {
  try {
    const { objectivesCompleted, intelCollected, comments } = req.body;
    const update = {
      status: 'complete',
      aar: {
        objectivesCompleted,
        intelCollected,
        comments,
        filedAt: new Date()
      }
    };
    const updatedMission = await db.updateMission(req.params.id, update);
    res.json(updatedMission);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/missions/:id', async (req, res) => {
  try {
    const success = await db.deleteMission(req.params.id);
    res.json({ success });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Operator Endpoints
app.get('/api/operators', async (req, res) => {
  try {
    const operators = await db.getOperators();
    res.json(operators);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/operators/:id', async (req, res) => {
  try {
    const operator = await db.getOperatorById(req.params.id);
    res.json(operator);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/operators', async (req, res) => {
  try {
    const newOp = await db.createOperator(req.body);
    res.status(201).json(newOp);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/operators/:id', async (req, res) => {
  try {
    const updatedOp = await db.updateOperator(req.params.id, req.body);
    res.json(updatedOp);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Team Endpoints
app.get('/api/teams', async (req, res) => {
  try {
    const teams = await db.getTeams();
    res.json(teams);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/teams', async (req, res) => {
  try {
    const newTeam = await db.createTeam(req.body);
    res.status(201).json(newTeam);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/teams/:id/assign', async (req, res) => {
  try {
    const { operatorIds } = req.body;
    const updatedTeam = await db.updateTeam(req.params.id, { operators: operatorIds });
    res.json(updatedTeam);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Vehicle Endpoints
app.get('/api/vehicles', async (req, res) => {
  try {
    const vehicles = await db.getVehicles();
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/vehicles/:id', async (req, res) => {
  try {
    const updatedVehicle = await db.updateVehicle(req.params.id, req.body);
    res.json(updatedVehicle);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Root check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', fallbackMode: db.isFallback() });
});

app.listen(PORT, () => {
  console.log(`Express server running on port ${PORT}`);
});
