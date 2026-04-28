import React, { useState, useEffect } from 'react';

export default function Navbar({ tabs, activeTab, setActiveTab, isRunning, setIsRunning, speed, setSpeed, overallCongestion, trafficLevel }) {
  const [time, setTime] = useState(new Date());
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 1000,
      background: scrolled ? 'rgba(2,5,9,0.97)' : 'rgba(2,5,9,0.85)',
      backdropFilter: 'blur(24px)',
      borderBottom: '1px solid var(--bdr)',
      padding: '0 24px',
      display: 'flex', alignItems: 'center',
      height: '60px', gap: '8px',
      transition: 'all .3s ease',
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginRight: '24px', flexShrink: 0 }}>
        <div style={{
          width: 36, height: 36, borderRadius: '10px',
          background: 'linear-gradient(135deg, var(--cyan), var(--indigo))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '18px', boxShadow: '0 0 16px rgba(0,217,255,0.3)',
        }}>🚦</div>
        <div>
          <div style={{ fontFamily: 'var(--fd)', fontSize: '18px', letterSpacing: '3px', lineHeight: 1 }}>
            <span style={{ color: 'var(--cyan)' }}>Traffic</span>IQ
          </div>
          <div style={{ fontFamily: 'var(--fm)', fontSize: '9px', color: 'var(--txt3)', letterSpacing: '2px' }}>
            MONITOR v2.0
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', flex: 1, overflowX: 'auto' }}>
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
            display: 'flex', alignItems: 'center', gap: '7px',
            padding: '7px 14px', borderRadius: '8px',
            fontFamily: 'var(--fm)', fontSize: '12px', letterSpacing: '0.5px',
            color: activeTab === tab.id ? 'var(--cyan)' : 'var(--txt2)',
            background: activeTab === tab.id ? 'rgba(0,217,255,0.08)' : 'transparent',
            border: `1px solid ${activeTab === tab.id ? 'rgba(0,217,255,0.2)' : 'transparent'}`,
            cursor: 'pointer', transition: 'all .2s ease', whiteSpace: 'nowrap',
          }}>
            <span style={{ fontSize: '14px' }}>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Right controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
        {/* Overall status */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          padding: '6px 12px', borderRadius: '8px',
          background: `${trafficLevel?.bg || 'rgba(0,217,255,0.1)'}`,
          border: `1px solid ${trafficLevel?.color || 'var(--cyan)'}22`,
          fontFamily: 'var(--fm)', fontSize: '11px',
        }}>
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: trafficLevel?.color || 'var(--cyan)', animation: 'pulse 1.5s infinite' }} />
          <span style={{ color: trafficLevel?.color || 'var(--cyan)' }}>{overallCongestion}% — {trafficLevel?.label}</span>
        </div>

        {/* Speed control */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--fm)', fontSize: '11px', color: 'var(--txt2)' }}>
          <span>SPEED</span>
          {[1,2,4].map(s => (
            <button key={s} onClick={() => setSpeed(s)} style={{
              width: 28, height: 28, borderRadius: '6px', fontFamily: 'var(--fm)', fontSize: '11px',
              cursor: 'pointer', transition: 'all .2s',
              background: speed === s ? 'var(--cyan)' : 'var(--surf2)',
              color: speed === s ? 'var(--bg)' : 'var(--txt2)',
              border: speed === s ? 'none' : '1px solid var(--bdr)',
            }}>{s}x</button>
          ))}
        </div>

        {/* Play/Pause */}
        <button onClick={() => setIsRunning(p => !p)} style={{
          display: 'flex', alignItems: 'center', gap: '7px',
          padding: '8px 16px', borderRadius: '8px',
          fontFamily: 'var(--fm)', fontSize: '12px',
          background: isRunning ? 'rgba(34,197,94,0.1)' : 'rgba(245,166,35,0.1)',
          color: isRunning ? 'var(--green)' : 'var(--yellow)',
          border: `1px solid ${isRunning ? 'rgba(34,197,94,0.25)' : 'rgba(245,166,35,0.25)'}`,
          cursor: 'pointer', transition: 'all .2s',
        }}>
          <span>{isRunning ? '⏸' : '▶'}</span>
          {isRunning ? 'LIVE' : 'PAUSED'}
        </button>

        {/* Clock */}
        <div style={{
          fontFamily: 'var(--fm)', fontSize: '12px', color: 'var(--txt2)',
          padding: '6px 12px', borderRadius: '8px',
          background: 'var(--surf)', border: '1px solid var(--bdr)',
          letterSpacing: '1px',
        }}>
          {time.toLocaleTimeString()}
        </div>
      </div>
    </nav>
  );
}
