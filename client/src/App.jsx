import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Compass, Users, Shield, Terminal as TermIcon, Radio } from 'lucide-react';

import LandingPage from './components/LandingPage.jsx';
import OperationsView from './components/OperationsView.jsx';
import OperatorsView from './components/OperatorsView.jsx';
import TeamsVehiclesView from './components/TeamsVehiclesView.jsx';

function DashboardLayout() {
  const location = useLocation();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const activeTab = location.pathname;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw', overflow: 'hidden' }}>
      {/* Top HUD Bar */}
      <header className="mobile-header-hud" style={{
        background: 'rgba(5, 10, 8, 0.95)',
        borderBottom: '1px solid var(--color-border)',
        padding: '12px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontFamily: 'var(--font-mono)',
        zIndex: 100
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <Radio className="animate-pulse" style={{ color: 'var(--color-primary)', width: '18px', height: '18px' }} />
          <div>
            <div style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--color-text-bright)', letterSpacing: '0.15em' }}>
              GHOSTOPS // TACTICAL NET
            </div>
            <div style={{ fontSize: '9px', color: 'var(--color-muted)', letterSpacing: '0.1em' }}>
              SECURE DECRYPT // LEVEL 5 CLASSIFICATION
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="mobile-nav-tabs" style={{ display: 'flex', gap: '5px' }}>
          <Link to="/dashboard" style={{ textDecoration: 'none' }}>
            <button className={`tactical-btn ${activeTab === '/dashboard' ? 'primary' : ''}`} style={{ padding: '6px 12px', fontSize: '9px' }}>
              <Compass size={11} /> OPERATIONS
            </button>
          </Link>
          <Link to="/dashboard/operators" style={{ textDecoration: 'none' }}>
            <button className={`tactical-btn ${activeTab === '/dashboard/operators' ? 'primary' : ''}`} style={{ padding: '6px 12px', fontSize: '9px' }}>
              <Users size={11} /> OPERATORS
            </button>
          </Link>
          <Link to="/dashboard/teams-vehicles" style={{ textDecoration: 'none' }}>
            <button className={`tactical-btn ${activeTab === '/dashboard/teams-vehicles' ? 'primary' : ''}`} style={{ padding: '6px 12px', fontSize: '9px' }}>
              <Shield size={11} /> FLEET & TEAMS
            </button>
          </Link>
        </nav>

        {/* System telemetry */}
        <div className="hidden-mobile" style={{ display: 'flex', alignItems: 'center', gap: '20px', fontSize: '10px', color: 'var(--color-muted)' }}>
          <div>
            SAT_LINK: <span style={{ color: 'var(--color-primary)' }}>ONLINE [USA-144]</span>
          </div>
          <div>
            LOC_TIME: <span style={{ color: 'var(--color-text-bright)' }}>{time.toISOString().replace('T', ' ').substring(0, 19)}</span>
          </div>
        </div>
      </header>

      {/* Main Workspace View */}
      <main style={{ flex: 1, overflow: 'hidden', display: 'flex', background: 'rgba(5, 8, 6, 0.3)' }}>
        <Routes>
          <Route path="/" element={<OperationsView />} />
          <Route path="/operators" element={<OperatorsView />} />
          <Route path="/teams-vehicles" element={<TeamsVehiclesView />} />
        </Routes>
      </main>

      {/* Bottom Footer Status bar */}
      <footer className="mobile-footer" style={{
        background: 'rgba(5, 10, 8, 0.95)',
        borderTop: '1px solid var(--color-border)',
        padding: '6px 20px',
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '9px',
        fontFamily: 'var(--font-mono)',
        color: 'var(--color-muted)',
        zIndex: 100
      }}>
        <div>GHOSTRECON-CMD // SYSTEM_STATUS: READY</div>
        <div style={{ display: 'flex', gap: '15px' }}>
          <div>ENCRYPTION: AES-GCM-256</div>
          <div>CONSOLE: TTY-08</div>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard/*" element={<DashboardLayout />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
