import React, { useState, useEffect } from 'react';
import { Play, Plus, RotateCw, Trash, Check, X, FileText, Wind, MapPin, Eye, Info } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap, Polyline } from 'react-leaflet';
import L from 'leaflet';

const biomes = ["Rain Forest", "Volcanic Rain Forest", "Volcanic Dessert", "High Cliffs", "Salt Marsh", "High Thundra", "Fjordlands", "Rain Shadows", "Mead Lands"];
const provinces = ["Cape North", "Driftwood Islets", "Golem Island Sector 1", "Golem Island Sector 2", "Wild Coast", "Smugglers Coves", "Whalers Bay", "Fen Bog", "Sinking Country", "Mount Hodgson"];

const provinceCenters = {
  "Cape North": [37.0, -82.0],
  "Driftwood Islets": [36.5, -80.5],
  "Golem Island Sector 1": [38.0, -78.0],
  "Golem Island Sector 2": [38.2, -77.5],
  "Wild Coast": [35.0, -79.0],
  "Smugglers Coves": [35.5, -83.0],
  "Whalers Bay": [33.0, -82.5],
  "Fen Bog": [33.5, -80.0],
  "Sinking Country": [34.0, -83.5],
  "Mount Hodgson": [34.275, -81.562]
};

const mockLocations = {
  "Cape North": [
    { name: "Cape North Lighthouse", type: "outpost", x: -8210, y: -3710, description: "Coastal observation post." },
    { name: "Abandoned Fishery", type: "depot", x: -8180, y: -3690, description: "Old fishery now used by Sentinels." }
  ],
  "Driftwood Islets": [
    { name: "Driftwood Camp", type: "outpost", x: -8060, y: -3660, description: "Small island encampment." }
  ],
  "Golem Island Sector 1": [
    { name: "Chemical Refinery", type: "refinery", x: -7820, y: -3810, description: "Heavily fortified chemical manufacturing facility." },
    { name: "Golem Satellite Station", type: "comms", x: -7780, y: -3790, description: "Long-range satellite communications uplink dish." },
    { name: "Lava Shield Outpost", type: "outpost", x: -7810, y: -3780, description: "Strategic observation post monitoring lava flows." }
  ],
  "Golem Island Sector 2": [
    { name: "Sector 2 Command Center", type: "command", x: -7760, y: -3830, description: "Regional headquarters for security forces." },
    { name: "Sector 3 Bridge Access", type: "bridge", x: -7740, y: -3810, description: "Critical gate connecting northern and southern sectors." }
  ],
  "Wild Coast": [
    { name: "Wind Farm Delta", type: "power", x: -7910, y: -3510, description: "Offshore wind array generating power for grid." },
    { name: "Sentinel Training Center", type: "training", x: -7880, y: -3490, description: "Perimeter checkpoint and combat drill field." },
    { name: "Ocelot Patrol Camp", type: "outpost", x: -7920, y: -3480, description: "Light infantry staging ground near coastline." }
  ],
  "Smugglers Coves": [
    { name: "Smugglers Hideout", type: "cave", x: -8310, y: -3560, description: "Hidden cove used for illicit supplies." }
  ],
  "Whalers Bay": [
    { name: "Whaler Port Facility", type: "port", x: -8260, y: -3310, description: "Cargo and refuel harbor for maritime logistics." },
    { name: "Cold Storage Depots", type: "depot", x: -8240, y: -3290, description: "Underground supply bunkers holding ammunition." }
  ],
  "Fen Bog": [
    { name: "Bog Research Station", type: "lab", x: -8010, y: -3360, description: "Ecological research center." }
  ],
  "Sinking Country": [
    { name: "Flooded Ruins", type: "ruins", x: -8360, y: -3410, description: "Ancient ruins submerged in water." }
  ],
  "Mount Hodgson": [
    { name: "Hodgson Weather Station", type: "weather", x: -8156, y: -3427, description: "High-altitude environmental radar dome." },
    { name: "Abandoned Mine Tunnel", type: "cave", x: -8100, y: -3400, description: "Sealed coal mine providing underground cover." }
  ]
};

const weatherData = {
  cloudless: { code: "CLR", label: "Cloudless", color: "#38bdf8", mobility: { FOOT: "GO", VHC: "GO", AIR: "GO", BOAT: "GO" } },
  sunshine: { code: "SUN", label: "Sunshine", color: "#fbbf24", mobility: { FOOT: "GO", VHC: "GO", AIR: "GO", BOAT: "GO" } },
  overcast: { code: "OVC", label: "Overcast", color: "#94a3b8", mobility: { FOOT: "GO", VHC: "GO", AIR: "GO", BOAT: "GO" } },
  precipitation: { code: "PCPN", label: "Precipitation", color: "#60a5fa", mobility: { FOOT: "GO", VHC: "GO", AIR: "DENY", BOAT: "GO" } },
  storm: { code: "STRM", label: "Storm", color: "#f87171", mobility: { FOOT: "DENY", VHC: "DENY", AIR: "DENY", BOAT: "DENY" } }
};

const MapEvents = ({ onMapClick, onMapHover }) => {
  useMapEvents({
    click(e) {
      if (onMapClick) onMapClick(e.latlng);
    },
    mousemove(e) {
      if (onMapHover) onMapHover(e.latlng);
    }
  });
  return null;
};

const GRID_START_LNG = -88.0;
const GRID_START_LAT = 40.0;
const GRID_INTERVAL = 0.25;

const getGridCol = (lng) => {
  const index = Math.floor((lng - GRID_START_LNG) / GRID_INTERVAL);
  if (index < 0) return '?';
  return index < 26 ? String.fromCharCode(65 + index) : String.fromCharCode(65 + Math.floor(index/26) - 1) + String.fromCharCode(65 + (index%26));
};

const getGridRow = (lat) => {
  const index = Math.floor((GRID_START_LAT - lat) / GRID_INTERVAL);
  if (index < 0) return '?';
  return index + 1;
};

const getGridReference = (lat, lng) => `${getGridCol(lng)}${getGridRow(lat)}`;

const TacticalGrid = () => {
  const lines = [];
  // Longitude lines (vertical)
  for (let lng = GRID_START_LNG; lng <= -70.0; lng += GRID_INTERVAL) {
    lines.push(
      <Polyline key={`v-${lng}`} positions={[[45.0, lng], [25.0, lng]]} pathOptions={{ color: 'rgba(56, 189, 248, 0.15)', weight: 1, dashArray: '4 4' }} />
    );
  }
  // Latitude lines (horizontal)
  for (let lat = GRID_START_LAT; lat >= 25.0; lat -= GRID_INTERVAL) {
    lines.push(
      <Polyline key={`h-${lat}`} positions={[[lat, -90.0], [lat, -70.0]]} pathOptions={{ color: 'rgba(56, 189, 248, 0.15)', weight: 1, dashArray: '4 4' }} />
    );
  }
  return <>{lines}</>;
};

const MapEffects = ({ selectedLocation, selProvince }) => {
  const map = useMap();
  useEffect(() => {
    if (selectedLocation) {
      map.flyTo([-selectedLocation.y/100, selectedLocation.x/100], 6, { animate: true, duration: 1.5 });
    } else if (selProvince && provinceCenters[selProvince]) {
      map.flyTo(provinceCenters[selProvince], 6, { animate: true, duration: 1.5 });
    }
  }, [selectedLocation, selProvince, map]);
  return null;
};

export default function OperationsView() {
  const [missions, setMissions] = useState([]);
  const [activeMission, setActiveMission] = useState(null);
  
  // New Mission Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [opSuggestions, setOpSuggestions] = useState([]);
  const [selectedOpName, setSelectedOpName] = useState("");
  const [isCustomNameMode, setIsCustomNameMode] = useState(false);
  const [creatingMission, setCreatingMission] = useState(false);

  const [hoveredGrid, setHoveredGrid] = useState("UNKNOWN");

  // Tactical Setup State
  const [selProvince, setSelProvince] = useState(provinces[0]);
  const [selBiome, setSelBiome] = useState(biomes[0]);
  const [objectiveMode, setObjectiveMode] = useState("ao_exploration");
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [infilPoint, setInfilPoint] = useState(null);
  const [exfilPoint, setExfilPoint] = useState(null);
  
  // Weather
  const [atmosphere, setAtmosphere] = useState("overcast");
  const [temp, setTemp] = useState(21);

  // HUD sheets state
  const [openSheet, setOpenSheet] = useState(null); // 'opord', 'advisory', 'phases', 'aar'
  const [generatingAI, setGeneratingAI] = useState(false);
  const [phaseReportText, setPhaseReportText] = useState("");

  // AAR Forms
  const [aarIntel, setAarIntel] = useState("");
  const [aarComments, setAarComments] = useState("");

  useEffect(() => {
    fetchMissions();
  }, []);

  const fetchMissions = async () => {
    try {
      const res = await fetch('/api/missions');
      const data = await res.json();
      setMissions(data);
      if (data.length > 0 && !activeMission) {
        loadMission(data[data.length - 1]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const loadMission = (mission) => {
    setActiveMission(mission);
    setSelProvince(mission.province || provinces[0]);
    setSelBiome(mission.biome || biomes[0]);
    if (mission.generator) {
      setInfilPoint(mission.generator.infilPoint || null);
      setExfilPoint(mission.generator.exfilPoint || null);
      setSelectedLocation(mission.generator.selectedLocations?.[0] || null);
    }
  };

  const deleteMission = async (id, e) => {
    e.stopPropagation();
    try {
      await fetch(`/api/missions/${id}`, { method: 'DELETE' });
      fetchMissions();
      if (activeMission?._id === id) {
        setActiveMission(null);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const openNewMissionModal = () => {
    // Generate Operation Name suggestions
    const prefixes = ["SILENT", "SHADOW", "PHANTOM", "GHOST", "COVERT", "BRUTAL", "CRIMSON", "ARCTIC", "DEEP"];
    const suffixes = ["ANVIL", "BLADE", "LANCE", "HAMMER", "BOLT", "SPECTRE", "DAGGER", "PROTOCOL", "ECHO"];
    const names = [];
    for (let i = 0; i < 3; i++) {
      const p = prefixes[Math.floor(Math.random() * prefixes.length)];
      const s = suffixes[Math.floor(Math.random() * suffixes.length)];
      names.push(`OPERATION ${p} ${s}`);
    }
    setOpSuggestions(names);
    setSelectedOpName(names[0]);
    setIsModalOpen(true);
  };

  const handleCreateMission = async () => {
    setCreatingMission(true);
    try {
      const res = await fetch('/api/missions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: selectedOpName })
      });
      const newM = await res.json();
      setMissions(prev => [...prev, newM]);
      loadMission(newM);
      setIsModalOpen(false);
    } catch (e) {
      console.error(e);
    } finally {
      setCreatingMission(false);
    }
  };

  const handleGenerateAI = async () => {
    if (!activeMission) return;
    setGeneratingAI(true);
    const locationsList = mockLocations[selProvince] || [];
    try {
      const res = await fetch(`/api/missions/${activeMission._id}/generate-ai`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          province: selProvince,
          biome: selBiome,
          objectiveMode,
          generationMode: 'ai',
          infilMethod: 'HALO',
          exfilMethod: 'Zodiac boat',
          selectedLocations: selectedLocation ? [selectedLocation] : locationsList.slice(0, 1)
        })
      });
      const data = await res.json();
      loadMission(data);
      setOpenSheet('advisory');
    } catch (e) {
      console.error(e);
    } finally {
      setGeneratingAI(false);
    }
  };

  const handleMapClick = (latlng) => {
    // Translate leaflet latlng back to our artificial coordinate system
    const x = Math.round(latlng.lng * 100);
    const y = Math.round(-latlng.lat * 100);
    
    // Check click near map locations
    const locations = mockLocations[selProvince] || [];
    const clickedLoc = locations.find(loc => Math.abs(loc.x - x) < 15 && Math.abs(loc.y - y) < 15);
    
    if (clickedLoc) {
      setSelectedLocation(clickedLoc);
      return;
    }

    if (!infilPoint) {
      setInfilPoint([x, y]);
    } else if (!exfilPoint) {
      setExfilPoint([x, y]);
      // Save infiltration coordinates to active mission
      saveMapCoordinates([x, y], infilPoint);
    } else {
      setInfilPoint([x, y]);
      setExfilPoint(null);
    }
  };

  const handleMapHover = (latlng) => {
    setHoveredGrid(getGridReference(latlng.lat, latlng.lng));
  };

  const saveMapCoordinates = async (exfil, infil) => {
    if (!activeMission) return;
    try {
      await fetch(`/api/missions/${activeMission._id}/generator`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          province: selProvince,
          biome: selBiome,
          generator: {
            infilPoint: infil,
            exfilPoint: exfil,
            selectedLocations: selectedLocation ? [selectedLocation] : []
          }
        })
      });
    } catch (e) {
      console.log(e);
    }
  };

  const handleAddPhase = async () => {
    if (!activeMission || !phaseReportText) return;
    const currentPhaseNum = (activeMission.phases?.length || 0) + 1;
    try {
      const res = await fetch(`/api/missions/${activeMission._id}/phases`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phaseNumber: currentPhaseNum,
          name: `Phase ${currentPhaseNum} Brief`,
          province: selProvince,
          biome: selBiome,
          report: phaseReportText
        })
      });
      const data = await res.json();
      loadMission(data);
      setPhaseReportText("");
      setOpenSheet('phases');
    } catch (e) {
      console.error(e);
    }
  };

  const handleFileAAR = async () => {
    if (!activeMission) return;
    try {
      const res = await fetch(`/api/missions/${activeMission._id}/aar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          objectivesCompleted: ["Neutralized active radar perimeter defense node", "Secured network decryption drive"],
          intelCollected: aarIntel,
          comments: aarComments
        })
      });
      const data = await res.json();
      loadMission(data);
      setOpenSheet(null);
      setAarIntel("");
      setAarComments("");
    } catch (e) {
      console.error(e);
    }
  };

  const locationsList = mockLocations[selProvince] || [];
  const currentAtmosphere = weatherData[atmosphere] || weatherData.overcast;

  return (
    <div className="ops-layout" style={{ flex: 1, display: 'flex', flexDirection: 'row', height: '100%', overflow: 'hidden' }}>
      
      {/* LEFT MODULE: Operations Logs & Creator */}
      <div className="ops-sidebar" style={{ width: '300px', borderRight: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', background: 'rgba(5, 8, 6, 0.4)' }}>
        
        {/* Logger header */}
        <div className="panel-header">
          <span>MISSION REGISTER</span>
          <button className="tactical-btn" onClick={openNewMissionModal} style={{ padding: '3px 8px' }}>
            <Plus size={10} /> NEW
          </button>
        </div>

        {/* Missions List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '15px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {missions.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--color-muted)', fontSize: '11px', marginTop: '40px', fontFamily: 'var(--font-mono)' }}>
              NO MISSIONS FILED
            </div>
          ) : (
            missions.map(m => {
              const isActive = activeMission?._id === m._id;
              const completedPhases = m.phases?.length || 0;
              return (
                <div
                  key={m._id}
                  onClick={() => loadMission(m)}
                  style={{
                    border: '1px solid',
                    borderColor: isActive ? 'var(--color-primary)' : 'var(--color-border)',
                    background: isActive ? 'rgba(124, 170, 121, 0.08)' : 'var(--color-panel)',
                    padding: '12px',
                    borderRadius: '2px',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--color-text-bright)' }}>
                      {m.name}
                    </div>
                    <button
                      onClick={(e) => deleteMission(m._id, e)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-muted)' }}
                    >
                      <Trash size={11} className="hover:text-red-400" />
                    </button>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', fontFamily: 'var(--font-mono)' }}>
                    <span style={{
                      textTransform: 'uppercase',
                      color: m.status === 'complete' ? 'var(--color-primary)' : m.status === 'active' ? 'var(--color-warning)' : 'var(--color-muted)'
                    }}>
                      [{m.status}]
                    </span>
                    {completedPhases > 0 && (
                      <span style={{ color: 'var(--color-muted)' }}>{completedPhases} PHASES</span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* MIDDLE MODULE: Sat-Map, HUD, Actions */}
      <div className="ops-map-container" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        
        {/* Top Control Bar */}
        <div style={{ background: 'rgba(5, 10, 8, 0.95)', borderBottom: '1px solid var(--color-border)', padding: '10px 15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          
          {/* AO Selector */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <select className="tactical-select" value={selProvince} onChange={e => { setSelProvince(e.target.value); setSelectedLocation(null); }} style={{ width: '150px' }}>
              {provinces.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <select className="tactical-select" value={selBiome} onChange={e => setSelBiome(e.target.value)} style={{ width: '130px' }}>
              {biomes.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>

          {/* Quick HUD action links */}
          {activeMission && (
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                className="tactical-btn"
                onClick={() => setOpenSheet(openSheet === 'opord' ? null : 'opord')}
                style={{ borderColor: activeMission.briefingText ? 'purple' : 'rgba(124, 170, 121, 0.3)' }}
              >
                <FileText size={10} /> OPORD
              </button>
              <button
                className="tactical-btn"
                onClick={() => setOpenSheet(openSheet === 'advisory' ? null : 'advisory')}
                disabled={!activeMission.aiGenerated}
              >
                <Info size={10} /> ADVISORY
              </button>
              <button
                className="tactical-btn"
                onClick={() => setOpenSheet(openSheet === 'phases' ? null : 'phases')}
              >
                PHASES {activeMission.phases?.length > 0 ? `[${activeMission.phases.length}]` : ''}
              </button>
              <button
                className="tactical-btn danger"
                onClick={() => setOpenSheet('aar')}
                disabled={activeMission.status === 'complete'}
              >
                DEBRIEF
              </button>
            </div>
          )}
        </div>

        {/* Tactical Map */}
        <div style={{ flex: 1, position: 'relative', background: '#030604', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          
          {/* Tactical Vector Screen with Leaflet */}
          <div
            className="radar-grid"
            style={{
              flex: 1,
              width: '100%',
              position: 'relative',
              border: '2px solid rgba(140, 168, 158, 0.1)',
              borderRadius: '2px'
            }}
          >
            <MapContainer
              center={[-4, 5]} // Default center based on typical tile ranges
              zoom={4}
              minZoom={2}
              maxZoom={6}
              style={{ height: '100%', width: '100%', background: '#030604' }}
              // A CRS is usually needed for game maps if they don't use lat/lng. 
              // Standard L.CRS.EPSG3857 often works for default leaflet tiles if they were rendered standardly.
            >
              <TileLayer
                url="https://swissgameguides.com/maps/ghost_recon_breakpoint/auroa/media/tiles/Default/{z}/{x}/{y}.jpg"
                noWrap={true}
                attribution='&copy; SwissGameGuides'
              />
              <TacticalGrid />
              <MapEvents onMapClick={handleMapClick} onMapHover={handleMapHover} />
              <MapEffects selectedLocation={selectedLocation} selProvince={selProvince} />

              {/* Infiltration crosshair marker */}
              {infilPoint && (
                <Marker 
                  position={[-infilPoint[1]/100, infilPoint[0]/100]} // Crude mapping for now until we calibrate
                  icon={L.divIcon({
                    className: 'custom-icon',
                    html: `
                      <div style="color: var(--color-primary); font-family: var(--font-mono); font-size: 8px;">
                        <div style="border: 1px solid var(--color-primary); width: 16px; height: 16px; border-radius: 50%; display: flex; align-items: center; justify-content: center;">+</div>
                        <span style="position: absolute; top: 16px; left: -12px; white-space: nowrap;">INFIL_VECTOR</span>
                      </div>
                    `,
                    iconAnchor: [8, 8]
                  })}
                />
              )}

              {/* Exfiltration crosshair marker */}
              {exfilPoint && (
                <Marker 
                  position={[-exfilPoint[1]/100, exfilPoint[0]/100]}
                  icon={L.divIcon({
                    className: 'custom-icon',
                    html: `
                      <div style="color: var(--color-blue); font-family: var(--font-mono); font-size: 8px;">
                        <div style="border: 1px solid var(--color-blue); width: 16px; height: 16px; border-radius: 50%; display: flex; align-items: center; justify-content: center;">x</div>
                        <span style="position: absolute; top: 16px; left: -12px; white-space: nowrap;">EXFIL_VECTOR</span>
                      </div>
                    `,
                    iconAnchor: [8, 8]
                  })}
                />
              )}

            {/* Map Locations Markers */}
            {locationsList.map((loc, idx) => {
              const isSelected = selectedLocation?.name === loc.name;
              return (
                <Marker
                  key={idx}
                  position={[-loc.y/100, loc.x/100]} // Crude mapping, to be adjusted
                  eventHandlers={{
                    click: (e) => {
                      setSelectedLocation(loc);
                    }
                  }}
                  icon={L.divIcon({
                    className: 'custom-location-icon',
                    html: `
                      <div style="display: flex; align-items: center; gap: 4px; pointer-events: auto;">
                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="${isSelected ? 'var(--color-primary)' : 'var(--color-muted)'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-map-pin"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>
                        <span style="font-size: 8px; font-family: var(--font-mono); color: ${isSelected ? 'var(--color-text-bright)' : 'var(--color-muted)'}; white-space: nowrap; background: rgba(0,0,0,0.6); padding: 1px 3px;">
                          [${loc.type.substring(0,3).toUpperCase()}] ${loc.name}
                        </span>
                      </div>
                    `,
                    iconAnchor: [6, 6]
                  })}
                />
              );
            })}
            </MapContainer>
          </div>

          {/* Interactive HUD overlay details */}
          <div style={{
            position: 'absolute',
            bottom: '15px',
            left: '15px',
            right: '15px',
            zIndex: 500,
            background: 'rgba(10, 18, 14, 0.9)',
            border: '1px solid var(--color-border)',
            padding: '10px 15px',
            borderRadius: '2px',
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: 'var(--font-mono)',
            fontSize: '9px',
            color: 'var(--color-muted)',
            pointerEvents: 'auto'
          }}>
            <div style={{ display: 'flex', gap: '20px' }}>
              <div>
                <span style={{ color: 'var(--color-primary)' }}>GRID: </span>
                {hoveredGrid}
              </div>
              <div>
                <span style={{ color: 'var(--color-primary)' }}>LOC: </span>
                {selProvince.replace('Sector', 'S').toUpperCase()} // {selBiome.toUpperCase()}
              </div>
            </div>
            <div>
              LOCATIONS: <span style={{ color: 'var(--color-text-bright)' }}>{selectedLocation ? selectedLocation.name : 'NO OBJ TARGET'}</span>
            </div>
            <div>
              VECTOR: <span style={{ color: infilPoint && exfilPoint ? 'var(--color-primary)' : 'var(--color-danger)' }}>
                {infilPoint && exfilPoint ? 'CALCULATED' : 'WAITING COORDINATES'}
              </span>
            </div>
          </div>

          {/* DUAL SLIDE-OVER AND EXPAND PANELS FOR DIAGNOSTICS & OPORD */}
          {openSheet === 'opord' && (
            <div style={{
              position: 'absolute',
              top: 0, left: 0, right: 0, bottom: 0,
              background: 'rgba(5, 8, 6, 0.95)',
              borderBottom: '1px solid var(--color-border)',
              padding: '20px',
              overflowY: 'auto',
              zIndex: 1000,
              display: 'flex',
              flexDirection: 'column',
              gap: '15px',
              fontFamily: 'var(--font-mono)',
              textAlign: 'left'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--color-border)', paddingBottom: '8px' }}>
                <span style={{ fontSize: '13px', color: 'var(--color-text-bright)' }}>// OPERATION ORDER (OPORD) //</span>
                <button onClick={() => setOpenSheet(null)} className="tactical-btn" style={{ padding: '2px 8px' }}>CLOSE</button>
              </div>
              <pre style={{ fontSize: '11px', whiteSpace: 'pre-wrap', color: 'var(--color-text)', lineHeight: '1.6' }}>
                {activeMission?.briefingText || "STANDBY... NO OPORD GENERATED FOR THIS MISSION REGISTER. EXECUTE INTEL SIMULATION PROCESS FIRST."}
              </pre>
            </div>
          )}

          {openSheet === 'advisory' && activeMission?.advisory && (
            <div style={{
              position: 'absolute',
              top: 0, left: 0, right: 0, bottom: 0,
              background: 'rgba(5, 8, 6, 0.95)',
              borderBottom: '1px solid var(--color-border)',
              padding: '20px',
              overflowY: 'auto',
              zIndex: 1000,
              display: 'flex',
              flexDirection: 'column',
              gap: '15px',
              fontFamily: 'var(--font-mono)',
              textAlign: 'left'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--color-border)', paddingBottom: '8px' }}>
                <span style={{ fontSize: '13px', color: 'var(--color-text-bright)' }}>// AI TACTICAL ADVISORY //</span>
                <button onClick={() => setOpenSheet(null)} className="tactical-btn" style={{ padding: '2px 8px' }}>CLOSE</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', fontSize: '11px' }}>
                <div>
                  <div style={{ color: 'var(--color-primary)', fontSize: '10px' }}>AO INTEL SUMMARY</div>
                  <p style={{ color: 'var(--color-text)' }}>{activeMission.advisory.aoSummary}</p>
                </div>
                <div>
                  <div style={{ color: 'var(--color-primary)', fontSize: '10px' }}>WEATHER DISRUPTORS</div>
                  <p style={{ color: 'var(--color-text)' }}>{activeMission.advisory.weatherImpact}</p>
                </div>

                <div style={{ borderTop: '1px dashed var(--color-border)', paddingTop: '10px' }}>
                  <div style={{ color: 'var(--color-primary)', fontSize: '11px', marginBottom: '8px' }}>COURSES OF ACTION (COAS)</div>
                  {activeMission.advisory.courses?.map((coa, idx) => (
                    <div key={idx} style={{
                      border: '1px solid var(--color-border)',
                      padding: '12px',
                      marginBottom: '10px',
                      background: 'rgba(0,0,0,0.3)',
                      borderRadius: '2px'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', marginBottom: '6px' }}>
                        <span style={{ color: 'var(--color-text-bright)' }}>{coa.name}</span>
                        <span style={{ color: coa.posture === 'stealth' ? 'var(--color-primary)' : coa.posture === 'aggressive' ? 'var(--color-danger)' : 'var(--color-warning)' }}>
                          {coa.posture.toUpperCase()}
                        </span>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', fontSize: '10px', marginBottom: '8px', color: 'var(--color-muted)' }}>
                        <div>INFIL: {coa.infiltration.method} ({coa.infiltration.timing})</div>
                        <div>WEAPONS: {coa.loadout.primaryWeaponType}</div>
                        <div>CAMO: {coa.loadout.camo}</div>
                      </div>
                      <div style={{ fontSize: '10px', marginBottom: '6px' }}>
                        <span style={{ color: 'var(--color-primary)' }}>STEPS:</span> {coa.execution.join(' ➔ ')}
                      </div>
                      <div style={{ fontSize: '9px', fontStyle: 'italic', color: 'var(--color-muted)' }}>
                        TRADEOFF: {coa.tradeoffs}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {openSheet === 'phases' && (
            <div style={{
              position: 'absolute',
              top: 0, left: 0, right: 0, bottom: 0,
              background: 'rgba(5, 8, 6, 0.95)',
              padding: '20px',
              overflowY: 'auto',
              zIndex: 1000,
              display: 'flex',
              flexDirection: 'column',
              gap: '15px',
              fontFamily: 'var(--font-mono)',
              textAlign: 'left'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--color-border)', paddingBottom: '8px' }}>
                <span style={{ fontSize: '13px', color: 'var(--color-text-bright)' }}>// MISSION PHASE LOGS //</span>
                <button onClick={() => setOpenSheet(null)} className="tactical-btn" style={{ padding: '2px 8px' }}>CLOSE</button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1, overflowY: 'auto', marginBottom: '15px' }}>
                {activeMission?.phases?.length === 0 ? (
                  <div style={{ color: 'var(--color-muted)', textAlign: 'center', marginTop: '30px' }}>NO DEBRIEF LOGS FILED YET</div>
                ) : (
                  activeMission?.phases?.map((p, idx) => (
                    <div key={idx} style={{ border: '1px solid var(--color-border)', padding: '10px', background: 'rgba(0,0,0,0.3)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-bright)', marginBottom: '5px' }}>
                        <span>PHASE {p.phaseNumber}: {p.name}</span>
                        <span style={{ fontSize: '9px', color: 'var(--color-muted)' }}>{new Date(p.timestamp).toLocaleString()}</span>
                      </div>
                      <p style={{ color: 'var(--color-muted)', fontSize: '10px' }}>{p.report}</p>
                    </div>
                  ))
                )}
              </div>

              {activeMission?.status !== 'complete' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid var(--color-border)', paddingTop: '15px' }}>
                  <span style={{ fontSize: '10px', color: 'var(--color-primary)' }}>FILE NEW PHASE LOG REPORT</span>
                  <textarea
                    className="tactical-input"
                    value={phaseReportText}
                    onChange={e => setPhaseReportText(e.target.value)}
                    placeholder="Enter tactical execution logs details for this phase..."
                    style={{ height: '60px', resize: 'none' }}
                  />
                  <button onClick={handleAddPhase} className="tactical-btn primary" style={{ alignSelf: 'flex-end' }}>
                    SUBMIT REPORT
                  </button>
                </div>
              )}
            </div>
          )}

          {openSheet === 'aar' && (
            <div style={{
              position: 'absolute',
              top: 0, left: 0, right: 0, bottom: 0,
              background: 'rgba(5, 8, 6, 0.95)',
              padding: '20px',
              overflowY: 'auto',
              zIndex: 1000,
              display: 'flex',
              flexDirection: 'column',
              gap: '15px',
              fontFamily: 'var(--font-mono)',
              textAlign: 'left'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--color-border)', paddingBottom: '8px' }}>
                <span style={{ fontSize: '13px', color: 'var(--color-text-bright)' }}>// AFTER ACTION DEBRIEF (AAR) //</span>
                <button onClick={() => setOpenSheet(null)} className="tactical-btn" style={{ padding: '2px 8px' }}>CLOSE</button>
              </div>

              {activeMission?.status === 'complete' && activeMission.aar ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div style={{ color: 'var(--color-primary)', fontSize: '12px' }}>MISSION COMPLETED // ARCHIVED</div>
                  <div>
                    <div style={{ color: 'var(--color-muted)', fontSize: '10px' }}>COLLECTED INTEL</div>
                    <p style={{ color: 'var(--color-text-bright)', fontSize: '11px' }}>{activeMission.aar.intelCollected || "None"}</p>
                  </div>
                  <div>
                    <div style={{ color: 'var(--color-muted)', fontSize: '10px' }}>COMMANDER DEBRIEF COMMENTS</div>
                    <p style={{ color: 'var(--color-text-bright)', fontSize: '11px' }}>{activeMission.aar.comments || "None"}</p>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '10px', color: 'var(--color-muted)' }}>COLLECTED INTEL DETAILS</label>
                    <textarea
                      className="tactical-input"
                      value={aarIntel}
                      onChange={e => setAarIntel(e.target.value)}
                      placeholder="Specify hard drives decrypted, weapon caches found, or logs captured..."
                      style={{ height: '60px', resize: 'none', marginTop: '5px' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '10px', color: 'var(--color-muted)' }}>COMMANDER CLOSING COMMENTS</label>
                    <textarea
                      className="tactical-input"
                      value={aarComments}
                      onChange={e => setAarComments(e.target.value)}
                      placeholder="Add squad ratings, performance reports, and tactical notes..."
                      style={{ height: '60px', resize: 'none', marginTop: '5px' }}
                    />
                  </div>
                  <button onClick={handleFileAAR} className="tactical-btn danger" style={{ marginTop: '10px', width: '100%', padding: '10px' }}>
                    SUBMIT FINAL DEBRIEF & CLOSE OPERATION
                  </button>
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* RIGHT MODULE: Location Info & Planning */}
      <div className="ops-info-panel" style={{ width: '300px', borderLeft: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', background: 'rgba(5, 8, 6, 0.4)' }}>
        
        <div className="panel-header">
          <span>TACTICAL SETTINGS</span>
        </div>

        {/* Tactical Parameters Panel */}
        <div style={{ padding: '15px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Objective Mode Selection */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontSize: '10px', color: 'var(--color-primary)', fontFamily: 'var(--font-mono)' }}>OBJECTIVE INTENT</span>
            <select className="tactical-select" value={objectiveMode} onChange={e => setObjectiveMode(e.target.value)}>
              <option value="ao_exploration">AO EXPLORATION / SWEEP</option>
              <option value="direct_action">DIRECT ACTION BREACH</option>
              <option value="intel_gathering">INTEL RETRIEVAL</option>
            </select>
          </div>

          {/* AI Advisor Button */}
          {activeMission && (
            <div style={{ borderBottom: '1px dashed var(--color-border)', paddingBottom: '20px' }}>
              <button
                onClick={handleGenerateAI}
                disabled={generatingAI}
                className="tactical-btn primary"
                style={{ width: '100%', padding: '10px' }}
              >
                {generatingAI ? 'EVALUATING SATELLITE...' : 'SIMULATE INTEL Briefing'}
              </button>
            </div>
          )}

          {/* Simulated Weather system */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '10px', color: 'var(--color-primary)', fontFamily: 'var(--font-mono)' }}>WEATHER CONTROLS</span>
              <button
                className="tactical-btn"
                style={{ padding: '2px 6px' }}
                onClick={() => {
                  const modes = Object.keys(weatherData);
                  setAtmosphere(modes[Math.floor(Math.random() * modes.length)]);
                  setTemp(Math.floor(Math.random() * 20) + 10);
                }}
              >
                <RotateCw size={9} /> REROLL
              </button>
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', background: 'rgba(0,0,0,0.5)', padding: '10px', borderRadius: '2px', border: '1px solid var(--color-border)' }}>
              <Wind size={24} style={{ color: currentAtmosphere.color }} />
              <div>
                <div style={{ fontSize: '11px', color: 'var(--color-text-bright)', fontFamily: 'var(--font-mono)' }}>
                  {currentAtmosphere.label.toUpperCase()}
                </div>
                <div style={{ fontSize: '9px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)' }}>
                  TEMP: {temp}°C // CLOUD: {currentAtmosphere.code}
                </div>
              </div>
            </div>

            {/* Quick buttons to select weather */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '4px' }}>
              {Object.entries(weatherData).map(([key, w]) => (
                <button
                  key={key}
                  onClick={() => setAtmosphere(key)}
                  style={{
                    padding: '3px 0',
                    fontSize: '8px',
                    fontFamily: 'var(--font-mono)',
                    border: '1px solid',
                    borderRadius: '1px',
                    background: atmosphere === key ? 'rgba(124, 170, 121, 0.15)' : 'none',
                    borderColor: atmosphere === key ? 'var(--color-primary)' : 'var(--color-border)',
                    color: atmosphere === key ? 'var(--color-text-bright)' : 'var(--color-muted)',
                    cursor: 'pointer'
                  }}
                >
                  {w.code}
                </button>
              ))}
            </div>
          </div>

          {/* Mobility restrictions Matrix */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontSize: '10px', color: 'var(--color-primary)', fontFamily: 'var(--font-mono)' }}>MOBILITY INDEX</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
              {Object.entries(currentAtmosphere.mobility).map(([type, status]) => (
                <div
                  key={type}
                  style={{
                    border: '1px solid var(--color-border)',
                    background: 'rgba(0,0,0,0.4)',
                    padding: '6px 3px',
                    textAlign: 'center',
                    fontFamily: 'var(--font-mono)'
                  }}
                >
                  <div style={{ fontSize: '8px', color: 'var(--color-muted)', marginBottom: '3px' }}>{type}</div>
                  <div style={{
                    fontSize: '10px',
                    fontWeight: 'bold',
                    color: status === 'GO' ? 'var(--color-primary)' : 'var(--color-danger)'
                  }}>
                    {status}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* NEW MISSION LOG MODAL */}
      {isModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.85)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }}>
          <div className="tactical-panel" style={{ width: '100%', maxWidth: '400px', background: 'rgba(5, 10, 8, 0.95)' }}>
            <div className="panel-header">
              <span>REGISTER OPERATION</span>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--color-muted)', cursor: 'pointer' }}>
                <X size={14} />
              </button>
            </div>
            <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              
              {isCustomNameMode ? (
                <div>
                  <label style={{ fontSize: '9px', color: 'var(--color-muted)' }}>ENTER CLASSIFIED NAME</label>
                  <input
                    type="text"
                    className="tactical-input"
                    value={selectedOpName}
                    onChange={e => setSelectedOpName(e.target.value.toUpperCase())}
                    style={{ marginTop: '5px' }}
                  />
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '9px', color: 'var(--color-muted)' }}>SUGGESTED ALIASES</span>
                    <button
                      className="tactical-btn"
                      style={{ padding: '1px 5px', fontSize: '8px' }}
                      onClick={() => {
                        const prefixes = ["SILENT", "SHADOW", "PHANTOM", "GHOST", "COVERT", "BRUTAL"];
                        const suffixes = ["ANVIL", "BLADE", "LANCE", "HAMMER", "BOLT", "SPECTRE"];
                        const names = [];
                        for(let i=0; i<3; i++) {
                          names.push(`OPERATION ${prefixes[Math.floor(Math.random()*prefixes.length)]} ${suffixes[Math.floor(Math.random()*suffixes.length)]}`);
                        }
                        setOpSuggestions(names);
                        setSelectedOpName(names[0]);
                      }}
                    >
                      REROLL
                    </button>
                  </div>
                  {opSuggestions.map(name => (
                    <button
                      key={name}
                      onClick={() => setSelectedOpName(name)}
                      style={{
                        padding: '10px',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '11px',
                        border: '1px solid',
                        background: selectedOpName === name ? 'rgba(124,170,121,0.1)' : 'none',
                        borderColor: selectedOpName === name ? 'var(--color-primary)' : 'var(--color-border)',
                        color: selectedOpName === name ? 'var(--color-text-bright)' : 'var(--color-muted)',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', borderTop: '1px dashed var(--color-border)', paddingTop: '10px', marginTop: '5px' }}>
                <button
                  style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', fontFamily: 'var(--font-mono)' }}
                  onClick={() => {
                    setIsCustomNameMode(!isCustomNameMode);
                    setSelectedOpName("");
                  }}
                >
                  {isCustomNameMode ? "CHOOSE FROM SUGGESTIONS" : "ENTER CUSTOM ALIAS"}
                </button>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button className="tactical-btn" onClick={() => setIsModalOpen(false)} style={{ flex: 1 }}>CANCEL</button>
                <button className="tactical-btn primary" onClick={handleCreateMission} disabled={creatingMission || !selectedOpName.trim()} style={{ flex: 1 }}>
                  {creatingMission ? 'CREATING...' : 'CREATE MISSION'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
