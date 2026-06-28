import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, ShieldAlert, Cpu, Database, Eye, Terminal } from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();
  const [logs, setLogs] = useState([]);
  const [percent, setPercent] = useState(0);
  const [bootState, setBootState] = useState('checking'); // checking, ready, entered

  const bootLogs = [
    "LOADING TACTICAL COMMAND INTERFACE...",
    "SECURE SOCKET DECRYPT LINKAGE [AES-256]... [ OK ]",
    "POLLING SATELLITE CONNECTION STATUS... [ OK ]",
    "GHOSTOPS_SATELLITE_COORDINATOR: Coupling established with USA-144",
    "RESOLVING DATABASE COLLECTIONS: Operators list loaded... [ OK ]",
    "RESOLVING DATABASE COLLECTIONS: Vehicle logs parsed... [ OK ]",
    "SYSTEM CHECK: All operators telemetry pinged. 100% active standby.",
    "READY TO INITIALIZE MAIN TERMINAL..."
  ];

  useEffect(() => {
    let currentLogIndex = 0;
    const logTimer = setInterval(() => {
      if (currentLogIndex < bootLogs.length) {
        setLogs(prev => [...prev, bootLogs[currentLogIndex]]);
        currentLogIndex++;
      } else {
        clearInterval(logTimer);
        setBootState('ready');
      }
    }, 400);

    const progressTimer = setInterval(() => {
      setPercent(prev => {
        if (prev < 100) return prev + 5;
        clearInterval(progressTimer);
        return 100;
      });
    }, 100);

    return () => {
      clearInterval(logTimer);
      clearInterval(progressTimer);
    };
  }, []);

  const handleEnterTerminal = () => {
    setBootState('entered');
    setTimeout(() => {
      navigate('/dashboard');
    }, 600);
  };

  return (
    <div style={{
      minHeight: '100vh',
      width: '100vw',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'var(--font-mono)',
      position: 'relative',
      padding: '20px',
      overflow: 'hidden'
    }} className="radar-grid">
      <div className="radar-sweep"></div>

      {/* Background Matrix-like Code Streams */}
      <div style={{
        position: 'absolute',
        top: '10px',
        left: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        opacity: 0.15,
        pointerEvents: 'none'
      }}>
        <div>GHOSTRECON-CMD_SYS: INIT_SHELL_SYS</div>
        <div>IP_ADDR: 10.244.92.12</div>
        <div>SYS_LOC: AN-02-BETA-CAMP</div>
        <div>KERN_VER: 4.19.12-GHOST</div>
      </div>

      <div className="tactical-panel" style={{
        width: '100%',
        maxWidth: '650px',
        background: 'rgba(5, 10, 8, 0.95)',
        boxShadow: '0 0 40px rgba(124, 170, 121, 0.15)',
        transform: bootState === 'entered' ? 'scale(0.9) translateY(-50px)' : 'scale(1)',
        opacity: bootState === 'entered' ? 0 : 1,
        transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
      }}>
        {/* Panel Header */}
        <div className="panel-header" style={{ borderBottom: '1px solid var(--color-border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Shield size={12} style={{ color: 'var(--color-primary)' }} />
            <span>AUTHENTICATION GATEWAY</span>
          </div>
          <div style={{ color: 'var(--color-primary)' }}>SECURE_LINK // ON</div>
        </div>

        {/* Panel Body */}
        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '25px', padding: '30px' }}>

          {/* Logo & Headline */}
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h1 style={{
              fontSize: '32px',
              color: 'var(--color-text-bright)',
              letterSpacing: '0.25em',
              fontWeight: 'normal',
              textShadow: '0 0 15px var(--color-primary-glow)'
            }}>
              GHOSTOPS
            </h1>
            <p style={{
              fontSize: '10px',
              letterSpacing: '0.4em',
              color: 'var(--color-primary)',
              textTransform: 'uppercase'
            }}>
              Tactical AI Command Interface
            </p>
          </div>

          {/* Diagnostic Stats HUD Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: '15px',
            borderTop: '1px dashed var(--color-border)',
            borderBottom: '1px dashed var(--color-border)',
            padding: '15px 0'
          }}>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <Cpu size={16} style={{ color: 'var(--color-primary)', opacity: 0.7 }} />
              <div style={{ fontSize: '10px' }}>
                <div style={{ color: 'var(--color-muted)', fontSize: '8px', letterSpacing: '0.1em' }}>PROCESSOR</div>
                <div style={{ color: 'var(--color-text-bright)' }}>98.2% CALIBRATED</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <Database size={16} style={{ color: 'var(--color-primary)', opacity: 0.7 }} />
              <div style={{ fontSize: '10px' }}>
                <div style={{ color: 'var(--color-muted)', fontSize: '8px', letterSpacing: '0.1em' }}>DB_LINK</div>
                <div style={{ color: 'var(--color-text-bright)' }}>CONNECTED [MERN]</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <ShieldAlert size={16} style={{ color: 'var(--color-primary)', opacity: 0.7 }} />
              <div style={{ fontSize: '10px' }}>
                <div style={{ color: 'var(--color-muted)', fontSize: '8px', letterSpacing: '0.1em' }}>ENCRYPTION</div>
                <div style={{ color: 'var(--color-text-bright)' }}>SECURE FIPS-140</div>
              </div>
            </div>
          </div>

          {/* Terminal Console Logs */}
          <div style={{
            background: 'rgba(0, 0, 0, 0.7)',
            border: '1px solid var(--color-border)',
            padding: '15px',
            borderRadius: '2px',
            height: '160px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '5px',
            fontSize: '9px',
            color: 'var(--color-primary)',
            textAlign: 'left'
          }}>
            {logs.map((log, i) => (
              <div key={i} style={{ display: 'flex', gap: '8px' }}>
                <span style={{ opacity: 0.5 }}>[{i + 1}]</span>
                <span>{log}</span>
              </div>
            ))}
          </div>



          {/* Progress bar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: 'var(--color-muted)' }}>
              <span>SYSTEM DECRYPT PROGRESS</span>
              <span>{percent}%</span>
            </div>
            <div style={{ height: '4px', width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid var(--color-border)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${percent}%`, background: 'var(--color-primary)', transition: 'width 0.1s ease', boxShadow: '0 0 5px var(--color-primary)' }}></div>
            </div>
          </div>

          {/* Action Trigger Button */}
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '10px' }}>
            <button
              onClick={handleEnterTerminal}
              disabled={bootState !== 'ready'}
              className="tactical-btn primary"
              style={{
                width: '100%',
                padding: '14px',
                fontSize: '11px',
                letterSpacing: '0.3em',
                boxShadow: bootState === 'ready' ? '0 0 20px rgba(124,170,121,0.25)' : 'none',
                transition: 'all 0.3s ease'
              }}
            >
              <Terminal size={14} /> INITIALIZE SECURE SHELL
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
