import React, { useState, useEffect } from 'react';
import { Plus, Check, Save, UserPlus, ShieldAlert, BookOpen, Terminal, X, Hammer } from 'lucide-react';

const weaponList = {
  ASR: ["M4A1", "416", "ACR", "AK47", "MK17"],
  SMG: ["MP7", "Vector", "MP5", "P90"],
  SNR: ["TAC50", "M82", "L115A3", "M200"],
  LMG: ["MK48", "M249", "MG36"],
  STG: ["M4 Super 90", "SASG12", "M590A1"],
  HDG: ["P226", "M9", "USP45", "57USG", "P12"]
};

const attachmentsOptions = {
  barrel: ["Short Barrel", "Standard", "Long Barrel"],
  muzzle: ["Suppressor", "Muzzle Brake", "Compensator"],
  magazine: ["Standard", "Extended", "Drum Mag", "Fast Mag"],
  scope: ["Iron Sights", "Red Dot", "EOTech", "Acog", "Elcan Spectre", "TARS101"],
  rail: ["None", "Laser Pointer", "Rangefinder"],
  underbarrel: ["None", "Foregrip", "Angled Grip", "Bipod", "Grenade Launcher"],
  stock: ["Standard Stock", "CTR Stock", "Adjustable Stock", "Fallen Stock"]
};

const perksOptions = ["Ballistic Resistance", "Silent Steps", "Fast Reload", "Long Range Focus", "Thermal Masking", "Sensor Jammer", "Ballistic Armor", "Explosive Shield", "Ammo Scavenger", "Hacker Profile", "Sensor Masking", "Explosives Expert", "Vehicle Repair", "Faster Deploy", "Leadership aura", "Iron Will"];

export default function OperatorsView() {
  const [operators, setOperators] = useState([]);
  const [selectedOperator, setSelectedOperator] = useState(null);
  const [teams, setTeams] = useState([]);
  
  // Modals state
  const [isNewOpOpen, setIsNewOpOpen] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);

  // New Operator Form Data
  const [newOpName, setNewOpName] = useState("");
  const [newOpCallSign, setNewOpCallSign] = useState("");
  const [newOpClass, setNewOpClass] = useState("Assault");
  const [newOpRank, setNewOpRank] = useState("SSG");
  const [newOpBio, setNewOpBio] = useState("");

  // Assign Team State
  const [selectedTeamId, setSelectedTeamId] = useState("");

  useEffect(() => {
    fetchOperators();
    fetchTeams();
  }, []);

  const fetchOperators = async () => {
    try {
      const res = await fetch('/api/operators');
      const data = await res.json();
      setOperators(data);
      if (data.length > 0 && !selectedOperator) {
        setSelectedOperator(data[0]);
      } else if (selectedOperator) {
        const updated = data.find(o => o._id === selectedOperator._id);
        if (updated) setSelectedOperator(updated);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchTeams = async () => {
    try {
      const res = await fetch('/api/teams');
      const data = await res.json();
      setTeams(data);
      if (data.length > 0) setSelectedTeamId(data[0]._id);
    } catch (e) {
      console.error(e);
    }
  };

  const selectOperator = (op) => {
    setSelectedOperator(op);
  };

  const handleUpdateStatus = async (status) => {
    if (!selectedOperator) return;
    try {
      const res = await fetch(`/api/operators/${selectedOperator._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      setSelectedOperator(data);
      fetchOperators();
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateOperator = async () => {
    if (!newOpName || !newOpCallSign) return;
    try {
      const res = await fetch('/api/operators', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newOpName,
          callSign: newOpCallSign,
          class: newOpClass,
          rank: newOpRank,
          bio: newOpBio,
          loadout: {
            primary: { weaponType: 'ASR', weapon: 'M4A1', attachments: {} },
            secondary: { weaponType: 'SMG', weapon: 'MP7', attachments: {} },
            handgun: { weaponType: 'HDG', weapon: 'P226', attachments: {} },
            items: ['Frag Grenade', 'Smoke Grenade'],
            perks: ['Silent Steps'],
            helmet: 'FAST Bump Helmet',
            vest: 'JPC Plate Carrier',
            belt: 'Tactical Load Belt'
          }
        })
      });
      const data = await res.json();
      setOperators(prev => [...prev, data]);
      setSelectedOperator(data);
      setIsNewOpOpen(false);
      // Reset forms
      setNewOpName("");
      setNewOpCallSign("");
      setNewOpClass("Assault");
      setNewOpRank("SSG");
      setNewOpBio("");
    } catch (e) {
      console.error(e);
    }
  };

  const handleAssignTeam = async () => {
    if (!selectedOperator || !selectedTeamId) return;
    const team = teams.find(t => t._id === selectedTeamId);
    if (!team) return;
    
    // Check if operator already in team
    const updatedOps = [...team.operators.map(o => o._id || o)];
    if (!updatedOps.includes(selectedOperator._id)) {
      updatedOps.push(selectedOperator._id);
    }

    try {
      await fetch(`/api/teams/${selectedTeamId}/assign`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operatorIds: updatedOps })
      });
      fetchTeams();
      setIsAssignOpen(false);
    } catch (e) {
      console.error(e);
    }
  };

  // Weapon customization changes
  const handleWeaponChange = (slot, field, value) => {
    if (!selectedOperator) return;
    const loadout = { ...selectedOperator.loadout };
    if (field === 'weaponType') {
      loadout[slot] = {
        weaponType: value,
        weapon: weaponList[value]?.[0] || "",
        attachments: {}
      };
    } else if (field === 'weapon') {
      loadout[slot] = {
        ...loadout[slot],
        weapon: value,
        attachments: {}
      };
    } else {
      // attachment updates
      loadout[slot] = {
        ...loadout[slot],
        attachments: {
          ...loadout[slot].attachments,
          [field]: value
        }
      };
    }
    setSelectedOperator({
      ...selectedOperator,
      loadout
    });
  };

  const handleLoadoutInput = (field, value) => {
    if (!selectedOperator) return;
    setSelectedOperator({
      ...selectedOperator,
      loadout: {
        ...selectedOperator.loadout,
        [field]: value
      }
    });
  };

  const handleTogglePerk = (perk) => {
    if (!selectedOperator) return;
    let perks = [...(selectedOperator.loadout?.perks || [])];
    if (perks.includes(perk)) {
      perks = perks.filter(p => p !== perk);
    } else {
      perks.push(perk);
    }
    handleLoadoutInput('perks', perks);
  };

  const saveLoadout = async () => {
    if (!selectedOperator) return;
    try {
      const res = await fetch(`/api/operators/${selectedOperator._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loadout: selectedOperator.loadout })
      });
      const data = await res.json();
      setSelectedOperator(data);
      fetchOperators();
      alert("TACTICAL LOADOUT UPLOADED TO OPERATOR HUD LINK SUCCESSFUL");
    } catch (e) {
      console.error(e);
    }
  };

  const activeOps = operators.filter(o => o.status === 'Active');
  const woundedOps = operators.filter(o => o.status === 'Wounded' || o.status === 'Injured');
  const kiaOps = operators.filter(o => o.status === 'KIA');

  return (
    <div className="ops-layout" style={{ flex: 1, display: 'flex', flexDirection: 'row', height: '100%', overflow: 'hidden' }}>
      
      {/* LEFT PANEL: Operator Directory */}
      <div className="ops-sidebar" style={{ width: '260px', borderRight: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', background: 'rgba(5, 8, 6, 0.4)' }}>
        <div className="panel-header">
          <span>OPERATOR DIRECTORY</span>
          <button className="tactical-btn" onClick={() => setIsNewOpOpen(true)} style={{ padding: '3px 8px' }}>
            <UserPlus size={10} /> ADD
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          
          {/* Active section */}
          <div style={{ background: 'rgba(124,170,121,0.05)', padding: '5px 12px', fontSize: '9px', fontFamily: 'var(--font-mono)', borderBottom: '1px solid var(--color-border)', color: 'var(--color-primary)' }}>
            ACTIVE OPERATORS [{activeOps.length}]
          </div>
          {activeOps.map(op => (
            <div
              key={op._id}
              onClick={() => selectOperator(op)}
              style={{
                padding: '10px 15px',
                borderBottom: '1px solid rgba(140, 168, 158, 0.1)',
                cursor: 'pointer',
                background: selectedOperator?._id === op._id ? 'rgba(124, 170, 121, 0.08)' : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transition: 'background 0.2s ease'
              }}
            >
              <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--color-text-bright)' }}>
                {op.callSign.toUpperCase()}
              </span>
              <span className="status-dot active"></span>
            </div>
          ))}

          {/* Wounded section */}
          <div style={{ background: 'rgba(234,180,91,0.05)', padding: '5px 12px', fontSize: '9px', fontFamily: 'var(--font-mono)', borderBottom: '1px solid var(--color-border)', color: 'var(--color-warning)' }}>
            INFIRMARY WIA [{woundedOps.length}]
          </div>
          {woundedOps.map(op => (
            <div
              key={op._id}
              onClick={() => selectOperator(op)}
              style={{
                padding: '10px 15px',
                borderBottom: '1px solid rgba(140, 168, 158, 0.1)',
                cursor: 'pointer',
                background: selectedOperator?._id === op._id ? 'rgba(234, 180, 91, 0.08)' : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--color-text-bright)' }}>
                {op.callSign.toUpperCase()}
              </span>
              <span className="status-dot wounded"></span>
            </div>
          ))}

          {/* KIA section */}
          <div style={{ background: 'rgba(234,91,91,0.05)', padding: '5px 12px', fontSize: '9px', fontFamily: 'var(--font-mono)', borderBottom: '1px solid var(--color-border)', color: 'var(--color-danger)' }}>
            FALLEN HEROES KIA [{kiaOps.length}]
          </div>
          {kiaOps.map(op => (
            <div
              key={op._id}
              onClick={() => selectOperator(op)}
              style={{
                padding: '10px 15px',
                borderBottom: '1px solid rgba(140, 168, 158, 0.1)',
                cursor: 'pointer',
                background: selectedOperator?._id === op._id ? 'rgba(234, 91, 91, 0.08)' : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--color-text-bright)' }}>
                {op.callSign.toUpperCase()}
              </span>
              <span className="status-dot kia"></span>
            </div>
          ))}

        </div>
      </div>

      {/* MIDDLE PANEL: Operator dossier files */}
      <div className="ops-map-container" style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'rgba(10, 18, 14, 0.4)', borderRight: '1px solid var(--color-border)', overflowY: 'auto' }}>
        <div className="panel-header">
          <span>OPERATOR FILE</span>
        </div>

        {selectedOperator ? (
          <div style={{ padding: '25px', display: 'flex', flexDirection: 'column', gap: '20px', textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h2 style={{ fontSize: '24px', color: 'var(--color-text-bright)', fontFamily: 'var(--font-mono)' }}>
                  {selectedOperator.callSign.toUpperCase()}
                </h2>
                <div style={{ fontSize: '11px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>
                  RANK: {selectedOperator.rank} // CLASS: {selectedOperator.class.toUpperCase()}
                </div>
              </div>
              
              {/* Status toggles */}
              <div style={{ display: 'flex', gap: '4px' }}>
                <button onClick={() => handleUpdateStatus('Active')} className={`tactical-btn ${selectedOperator.status === 'Active' ? 'primary' : ''}`} style={{ padding: '4px 8px', fontSize: '9px' }}>ACT</button>
                <button onClick={() => handleUpdateStatus('Wounded')} className={`tactical-btn ${selectedOperator.status === 'Wounded' ? 'primary' : ''}`} style={{ padding: '4px 8px', fontSize: '9px' }}>WIA</button>
                <button onClick={() => handleUpdateStatus('KIA')} className={`tactical-btn danger ${selectedOperator.status === 'KIA' ? 'primary' : ''}`} style={{ padding: '4px 8px', fontSize: '9px' }}>KIA</button>
              </div>
            </div>

            {/* Dossier description */}
            <div style={{ border: '1px solid var(--color-border)', padding: '15px', background: 'rgba(0,0,0,0.5)', borderRadius: '2px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px dashed var(--color-border)', paddingBottom: '6px', marginBottom: '10px' }}>
                <BookOpen size={13} style={{ color: 'var(--color-primary)' }} />
                <span style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--color-text-bright)' }}>BIOGRAPHICAL PROFILE</span>
              </div>
              <p style={{ fontSize: '11px', lineHeight: '1.6', color: 'var(--color-text)', fontFamily: 'var(--font-mono)' }}>
                {selectedOperator.bio || "No tactical record registered for this operator. Secure clearance level required."}
              </p>
            </div>

            {/* Deployment squads assigning */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--color-border)', paddingTop: '20px' }}>
              <div style={{ fontFamily: 'var(--font-mono)' }}>
                <div style={{ fontSize: '8px', color: 'var(--color-muted)' }}>ASSIGNED UNIT</div>
                <div style={{ fontSize: '12px', color: 'var(--color-text-bright)' }}>
                  {teams.find(t => t.operators.some(o => (o._id || o) === selectedOperator._id))?.name || "UNASSIGNED // STANDBY"}
                </div>
              </div>
              <button className="tactical-btn" onClick={() => setIsAssignOpen(true)}>
                <UserPlus size={11} /> DEPLOY TO SQUAD
              </button>
            </div>

          </div>
        ) : (
          <div style={{ margin: 'auto', color: 'var(--color-muted)', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
            SELECT OPERATOR DOSSIER TO LOAD
          </div>
        )}
      </div>

      {/* RIGHT PANEL: Tactical loadout customizer */}
      <div className="ops-info-panel" style={{ width: '340px', display: 'flex', flexDirection: 'column', background: 'rgba(5, 8, 6, 0.4)', overflowY: 'auto' }}>
        <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>HUD LOADOUT SYSTEM</span>
          <button className="tactical-btn primary" onClick={saveLoadout} style={{ padding: '3px 8px' }}>
            <Save size={10} /> SAVE
          </button>
        </div>

        {selectedOperator ? (
          <div style={{ padding: '15px', display: 'flex', flexDirection: 'column', gap: '20px', textAlign: 'left' }}>
            
            {/* Primary Weapon configuration */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderBottom: '1px dashed var(--color-border)', paddingBottom: '15px' }}>
              <span style={{ fontSize: '10px', color: 'var(--color-primary)', fontFamily: 'var(--font-mono)' }}>PRIMARY ASSAULT COMPONENT</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                <select className="tactical-select" value={selectedOperator.loadout?.primary?.weaponType || 'ASR'} onChange={e => handleWeaponChange('primary', 'weaponType', e.target.value)}>
                  <option value="ASR">ASSAULT RIFLE</option>
                  <option value="SMG">SUBMACHINE GUN</option>
                  <option value="SNR">SNIPER RIFLE</option>
                  <option value="LMG">HEAVY LMG</option>
                  <option value="STG">SHOTGUN</option>
                </select>
                <select className="tactical-select" value={selectedOperator.loadout?.primary?.weapon || ''} onChange={e => handleWeaponChange('primary', 'weapon', e.target.value)}>
                  {(weaponList[selectedOperator.loadout?.primary?.weaponType || 'ASR'] || []).map(w => (
                    <option key={w} value={w}>{w}</option>
                  ))}
                </select>
              </div>

              {/* Attachments selections */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginTop: '4px' }}>
                <div>
                  <div style={{ fontSize: '8px', color: 'var(--color-muted)' }}>MUZZLE</div>
                  <select className="tactical-select" value={selectedOperator.loadout?.primary?.attachments?.muzzle || ''} onChange={e => handleWeaponChange('primary', 'muzzle', e.target.value)}>
                    <option value="">NONE</option>
                    {attachmentsOptions.muzzle.map(o => <option key={o} value={o}>{o.toUpperCase()}</option>)}
                  </select>
                </div>
                <div>
                  <div style={{ fontSize: '8px', color: 'var(--color-muted)' }}>SCOPE OPTIC</div>
                  <select className="tactical-select" value={selectedOperator.loadout?.primary?.attachments?.scope || ''} onChange={e => handleWeaponChange('primary', 'scope', e.target.value)}>
                    <option value="">NONE</option>
                    {attachmentsOptions.scope.map(o => <option key={o} value={o}>{o.toUpperCase()}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Handgun configuration */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderBottom: '1px dashed var(--color-border)', paddingBottom: '15px' }}>
              <span style={{ fontSize: '10px', color: 'var(--color-primary)', fontFamily: 'var(--font-mono)' }}>SIDEARM BACKUP</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                <select className="tactical-select" value="HDG" disabled>
                  <option value="HDG">HANDGUN</option>
                </select>
                <select className="tactical-select" value={selectedOperator.loadout?.handgun?.weapon || 'P226'} onChange={e => handleWeaponChange('handgun', 'weapon', e.target.value)}>
                  {weaponList.HDG.map(w => <option key={w} value={w}>{w}</option>)}
                </select>
              </div>
            </div>

            {/* Tactical Uniform camouflage */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span style={{ fontSize: '10px', color: 'var(--color-primary)', fontFamily: 'var(--font-mono)' }}>GEAR HUDS</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                <div>
                  <div style={{ fontSize: '8px', color: 'var(--color-muted)' }}>HELMET</div>
                  <input type="text" className="tactical-input" value={selectedOperator.loadout?.helmet || ''} onChange={e => handleLoadoutInput('helmet', e.target.value)} />
                </div>
                <div>
                  <div style={{ fontSize: '8px', color: 'var(--color-muted)' }}>TACTICAL VEST</div>
                  <input type="text" className="tactical-input" value={selectedOperator.loadout?.vest || ''} onChange={e => handleLoadoutInput('vest', e.target.value)} />
                </div>
              </div>
            </div>

            {/* Tactical Perks list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span style={{ fontSize: '10px', color: 'var(--color-primary)', fontFamily: 'var(--font-mono)' }}>ACTIVE HUD PERKS</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', maxHeight: '100px', overflowY: 'auto', border: '1px solid var(--color-border)', padding: '8px', background: 'rgba(0,0,0,0.4)' }}>
                {perksOptions.map(perk => {
                  const isSelected = selectedOperator.loadout?.perks?.includes(perk);
                  return (
                    <button
                      key={perk}
                      onClick={() => handleTogglePerk(perk)}
                      style={{
                        padding: '2px 6px',
                        fontSize: '8px',
                        fontFamily: 'var(--font-mono)',
                        border: '1px solid',
                        background: isSelected ? 'rgba(124, 170, 121, 0.15)' : 'none',
                        borderColor: isSelected ? 'var(--color-primary)' : 'var(--color-border)',
                        color: isSelected ? 'var(--color-text-bright)' : 'var(--color-muted)',
                        cursor: 'pointer',
                        borderRadius: '1px'
                      }}
                    >
                      {perk.toUpperCase()}
                    </button>
                  );
                })}
              </div>
            </div>

          </div>
        ) : null}
      </div>

      {/* NEW OPERATOR MODAL */}
      {isNewOpOpen && (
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
              <span>ADD TACTICAL OPERATOR</span>
              <button onClick={() => setIsNewOpOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--color-muted)', cursor: 'pointer' }}>
                <X size={14} />
              </button>
            </div>
            <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px', textAlign: 'left' }}>
              <div>
                <label style={{ fontSize: '9px', color: 'var(--color-muted)' }}>OPERATOR FULL NAME</label>
                <input type="text" className="tactical-input" value={newOpName} onChange={e => setNewOpName(e.target.value)} style={{ marginTop: '5px' }} />
              </div>
              <div>
                <label style={{ fontSize: '9px', color: 'var(--color-muted)' }}>CALL SIGN (ALIAS)</label>
                <input type="text" className="tactical-input" value={newOpCallSign} onChange={e => setNewOpCallSign(e.target.value)} style={{ marginTop: '5px' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '9px', color: 'var(--color-muted)' }}>TACTICAL CLASS</label>
                  <select className="tactical-select" value={newOpClass} onChange={e => setNewOpClass(e.target.value)} style={{ marginTop: '5px' }}>
                    <option value="Assault">ASSAULT</option>
                    <option value="Recon">RECON</option>
                    <option value="Support">SUPPORT</option>
                    <option value="Engineer">ENGINEER</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '9px', color: 'var(--color-muted)' }}>SQUAD RANK</label>
                  <input type="text" className="tactical-input" value={newOpRank} onChange={e => setNewOpRank(e.target.value)} style={{ marginTop: '5px' }} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '9px', color: 'var(--color-muted)' }}>DOSSIER BIOGRAPHY PROFILE</label>
                <textarea className="tactical-input" value={newOpBio} onChange={e => setNewOpBio(e.target.value)} style={{ height: '60px', resize: 'none', marginTop: '5px' }} />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button className="tactical-btn" onClick={() => setIsNewOpOpen(false)} style={{ flex: 1 }}>CANCEL</button>
                <button className="tactical-btn primary" onClick={handleCreateOperator} disabled={!newOpName || !newOpCallSign} style={{ flex: 1 }}>
                  CREATE DOSSIER
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SQUAD ASSIGNMENT MODAL */}
      {isAssignOpen && (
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
          <div className="tactical-panel" style={{ width: '100%', maxWidth: '350px', background: 'rgba(5, 10, 8, 0.95)' }}>
            <div className="panel-header">
              <span>ASSIGN TO SQUAD UNIT</span>
              <button onClick={() => setIsAssignOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--color-muted)', cursor: 'pointer' }}>
                <X size={14} />
              </button>
            </div>
            <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '15px', textAlign: 'left' }}>
              <div>
                <label style={{ fontSize: '9px', color: 'var(--color-muted)' }}>SELECT SQUADRON</label>
                <select className="tactical-select" value={selectedTeamId} onChange={e => setSelectedTeamId(e.target.value)} style={{ marginTop: '5px' }}>
                  {teams.map(t => <option key={t._id} value={t._id}>{t.name.toUpperCase()}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button className="tactical-btn" onClick={() => setIsAssignOpen(false)} style={{ flex: 1 }}>CANCEL</button>
                <button className="tactical-btn primary" onClick={handleAssignTeam} style={{ flex: 1 }}>ASSIGN UNIT</button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
