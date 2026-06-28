import React, { useState, useEffect } from 'react';
import { Plus, Shield, ShieldAlert, Cpu, Wrench, X, Eye } from 'lucide-react';

export default function TeamsVehiclesView() {
  const [teams, setTeams] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  
  // Modals state
  const [isNewTeamOpen, setIsNewTeamOpen] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");

  useEffect(() => {
    fetchTeams();
    fetchVehicles();
  }, []);

  const fetchTeams = async () => {
    try {
      const res = await fetch('/api/teams');
      const data = await res.json();
      setTeams(data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchVehicles = async () => {
    try {
      const res = await fetch('/api/vehicles');
      const data = await res.json();
      setVehicles(data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateTeam = async () => {
    if (!newTeamName) return;
    try {
      const res = await fetch('/api/teams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newTeamName, operators: [] })
      });
      const data = await res.json();
      setTeams(prev => [...prev, data]);
      setIsNewTeamOpen(false);
      setNewTeamName("");
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateTeamDeployment = async (teamId, field, value) => {
    try {
      const team = teams.find(t => t._id === teamId);
      if (!team) return;
      const res = await fetch(`/api/teams/${teamId}/assign`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          operatorIds: team.operators.map(o => o._id || o),
          [field]: value
        })
      });
      fetchTeams();
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleVehicleStatus = async (vehicleId, currentStatus) => {
    let nextStatus = "Operational";
    if (currentStatus === "Operational") nextStatus = "Maintenance";
    else if (currentStatus === "Maintenance") nextStatus = "Damaged";

    try {
      await fetch(`/api/vehicles/${vehicleId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      fetchVehicles();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="ops-layout" style={{ flex: 1, display: 'flex', flexDirection: 'row', height: '100%', overflow: 'hidden' }}>
      
      {/* LEFT AREA: Squad rosters & Deployments */}
      <div className="ops-map-container" style={{ flex: 1, borderRight: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
        <div className="panel-header">
          <span>DEPLOYED SQUADS</span>
          <button className="tactical-btn" onClick={() => setIsNewTeamOpen(true)} style={{ padding: '3px 8px' }}>
            <Plus size={10} /> NEW SQUAD
          </button>
        </div>

        <div style={{ padding: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', textAlign: 'left' }}>
          {teams.length === 0 ? (
            <div style={{ color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '12px', gridColumn: '1/-1', textAlign: 'center', marginTop: '40px' }}>
              NO ACTIVE COVERT SQUADS DEFINED
            </div>
          ) : (
            teams.map(team => (
              <div key={team._id} className="tactical-panel" style={{ background: 'var(--color-panel)', display: 'flex', flexDirection: 'column', height: 'fit-content' }}>
                
                {/* Header */}
                <div style={{ background: 'rgba(16, 28, 22, 0.95)', borderBottom: '1px solid var(--color-border)', padding: '12px 15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--color-text-bright)' }}>
                    {team.name.toUpperCase()}
                  </div>
                  <span className={`status-dot ${team.status === 'Ready' ? 'active' : team.status === 'Deployed' ? 'wounded' : 'kia'}`}></span>
                </div>

                {/* Body */}
                <div style={{ padding: '15px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  
                  {/* Deployment configurations */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <div style={{ fontSize: '8px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)' }}>DEPLOYMENT AO</div>
                      <input
                        type="text"
                        className="tactical-input"
                        value={team.AO || ''}
                        onChange={e => handleUpdateTeamDeployment(team._id, 'AO', e.target.value)}
                        placeholder="UNASSIGNED"
                        style={{ marginTop: '4px' }}
                      />
                    </div>
                    <div>
                      <div style={{ fontSize: '8px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)' }}>TACTICAL POSTURE</div>
                      <select
                        className="tactical-select"
                        value={team.posture}
                        onChange={e => handleUpdateTeamDeployment(team._id, 'posture', e.target.value)}
                        style={{ marginTop: '4px' }}
                      >
                        <option value="Stealth">STEALTH</option>
                        <option value="Balanced">BALANCED</option>
                        <option value="Aggressive">AGGRESSIVE</option>
                      </select>
                    </div>
                  </div>

                  {/* Roster Operators list */}
                  <div style={{ borderTop: '1px dashed var(--color-border)', paddingTop: '10px' }}>
                    <div style={{ fontSize: '9px', color: 'var(--color-primary)', fontFamily: 'var(--font-mono)', marginBottom: '8px' }}>
                      TEAM ROSTER UNITS
                    </div>
                    {team.operators.length === 0 ? (
                      <div style={{ fontSize: '10px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontStyle: 'italic', padding: '5px' }}>
                        No operators assigned. Assign via operator file.
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {team.operators.map(op => (
                          <div key={op._id} style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            border: '1px solid var(--color-border)',
                            padding: '6px 10px',
                            background: 'rgba(0,0,0,0.3)',
                            fontSize: '11px',
                            fontFamily: 'var(--font-mono)'
                          }}>
                            <span style={{ color: 'var(--color-text-bright)' }}>{op.callSign.toUpperCase()}</span>
                            <span style={{ fontSize: '9px', color: 'var(--color-muted)' }}>{op.class.toUpperCase()}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

              </div>
            ))
          )}
        </div>
      </div>

      {/* RIGHT PANEL: Fleet / Vehicles registers */}
      <div className="ops-info-panel" style={{ width: '340px', display: 'flex', flexDirection: 'column', background: 'rgba(5, 8, 6, 0.4)' }}>
        <div className="panel-header">
          <span>FLEET VEHICLE HUB</span>
        </div>

        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '15px', overflowY: 'auto' }}>
          {vehicles.map(v => {
            const isOpt = v.status === 'Operational';
            const isMaint = v.status === 'Maintenance';
            
            return (
              <div
                key={v._id}
                style={{
                  border: '1px solid var(--color-border)',
                  background: 'var(--color-panel)',
                  padding: '15px',
                  borderRadius: '2px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  textAlign: 'left'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--color-text-bright)', fontWeight: '600' }}>
                    {v.name.toUpperCase()}
                  </span>
                  
                  {/* Status Toggle control */}
                  <button
                    onClick={() => handleToggleVehicleStatus(v._id, v.status)}
                    className="tactical-btn"
                    style={{
                      padding: '3px 8px',
                      fontSize: '8px',
                      borderColor: isOpt ? 'var(--color-primary)' : isMaint ? 'var(--color-warning)' : 'var(--color-danger)',
                      color: isOpt ? 'var(--color-primary)' : isMaint ? 'var(--color-warning)' : 'var(--color-danger)',
                      background: 'rgba(0,0,0,0.4)'
                    }}
                  >
                    {v.status.toUpperCase()}
                  </button>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', fontFamily: 'var(--font-mono)', color: 'var(--color-muted)' }}>
                  <span>TYPE: {v.type.toUpperCase()}</span>
                  <span>LOC: {v.location.toUpperCase()}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* NEW TEAM MODAL */}
      {isNewTeamOpen && (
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
              <span>CREATE SQUAD UNIT</span>
              <button onClick={() => setIsNewTeamOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--color-muted)', cursor: 'pointer' }}>
                <X size={14} />
              </button>
            </div>
            <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '15px', textAlign: 'left' }}>
              <div>
                <label style={{ fontSize: '9px', color: 'var(--color-muted)' }}>SQUADRON NAME</label>
                <input
                  type="text"
                  className="tactical-input"
                  value={newTeamName}
                  onChange={e => setNewTeamName(e.target.value)}
                  placeholder="e.g. Charlie Squad"
                  style={{ marginTop: '5px' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button className="tactical-btn" onClick={() => setIsNewTeamOpen(false)} style={{ flex: 1 }}>CANCEL</button>
                <button className="tactical-btn primary" onClick={handleCreateTeam} disabled={!newTeamName.trim()} style={{ flex: 1 }}>
                  CREATE SQUAD
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
