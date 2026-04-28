import React, { useState } from 'react';
import { getTrafficLevel } from '../data/mockData';

function TrafficLight({ state }) {
  const lights = ['red', 'yellow', 'green'];
  const colors  = { red: '#ef4444', yellow: '#f5a623', green: '#22c55e' };
  return (
    <div style={{
      background: '#111', borderRadius: '12px', padding: '10px 8px',
      display: 'flex', flexDirection: 'column', gap: '6px',
      border: '2px solid #222', width: '36px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
    }}>
      {lights.map(l => (
        <div key={l} style={{
          width: 18, height: 18, borderRadius: '50%',
          background: state === l ? colors[l] : '#1a1a1a',
          boxShadow: state === l ? `0 0 12px ${colors[l]}, 0 0 24px ${colors[l]}80` : 'none',
          transition: 'all .3s ease',
        }} />
      ))}
    </div>
  );
}

function SignalCard({ int, signalState, onAdjust, onOverride }) {
  const level = getTrafficLevel(int.congestion);
  const [editing, setEditing] = useState(false);
  const [greenTime, setGreenTime] = useState(int.greenTime);

  return (
    <div className="card" style={{ borderColor: `${level.color}22` }}>
      <div className="card-glow" style={{ background: `radial-gradient(ellipse at 50% 0%,${level.color}08,transparent 70%)` }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <div>
          <div style={{ fontFamily: 'var(--fm)', fontSize: '12px', color: 'var(--txt)', marginBottom: '4px' }}>{int.name}</div>
          <div style={{ fontFamily: 'var(--fm)', fontSize: '10px', color: 'var(--txt3)' }}>Zone {int.zone} · {int.lanes} lanes</div>
        </div>
        <div style={{
          padding: '4px 10px', borderRadius: '100px',
          background: level.bg, color: level.color,
          fontFamily: 'var(--fm)', fontSize: '10px',
        }}>{level.label}</div>
      </div>

      {/* Traffic light visual */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '16px' }}>
        <TrafficLight state={signalState || 'green'} />
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justify: 'space-between', fontFamily: 'var(--fm)', fontSize: '11px', marginBottom: '6px' }}>
            <span style={{ color: 'var(--txt2)' }}>Congestion</span>
            <span style={{ color: level.color }}>{int.congestion}%</span>
          </div>
          <div className="progress-wrap" style={{ marginBottom: '8px' }}>
            <div className="progress-fill" style={{ width: `${int.congestion}%`, background: level.color }} />
          </div>
          <div style={{ display: 'flex', gap: '12px', fontFamily: 'var(--fm)', fontSize: '11px', color: 'var(--txt3)' }}>
            <span>🚗 {int.total}</span>
            <span>⚡ {int.avgSpeed} km/h</span>
            <span style={{ color: '#22c55e' }}>🟢 {int.greenTime}s</span>
          </div>
        </div>
      </div>

      {/* Signal state indicator */}
      <div style={{
        padding: '8px 12px', borderRadius: '8px', marginBottom: '12px',
        background: signalState === 'green' ? 'rgba(34,197,94,0.08)'
                  : signalState === 'yellow' ? 'rgba(245,166,35,0.08)'
                  : 'rgba(239,68,68,0.08)',
        border: `1px solid ${signalState === 'green' ? 'rgba(34,197,94,0.2)' : signalState === 'yellow' ? 'rgba(245,166,35,0.2)' : 'rgba(239,68,68,0.2)'}`,
        fontFamily: 'var(--fm)', fontSize: '11px',
        color: signalState === 'green' ? 'var(--green)' : signalState === 'yellow' ? 'var(--yellow)' : 'var(--red)',
        textTransform: 'uppercase', letterSpacing: '1px', textAlign: 'center',
      }}>
        ● {signalState || 'GREEN'} SIGNAL
      </div>

      {/* Green time adjuster */}
      {editing ? (
        <div style={{ marginBottom: '12px' }}>
          <div style={{ fontFamily: 'var(--fm)', fontSize: '11px', color: 'var(--txt2)', marginBottom: '6px' }}>
            Green Time: <span style={{ color: 'var(--green)' }}>{greenTime}s</span>
          </div>
          <input type="range" min="10" max="120" value={greenTime}
            onChange={e => setGreenTime(+e.target.value)}
            style={{ width: '100%', accentColor: 'var(--cyan)' }}
          />
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <button className="btn btn-success btn-sm" style={{ flex:1 }} onClick={() => { onAdjust(int.id, greenTime); setEditing(false); }}>Apply</button>
            <button className="btn btn-outline btn-sm" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-outline btn-sm" style={{ flex:1 }} onClick={() => setEditing(true)}>⏱ Adjust</button>
          <button className="btn btn-danger btn-sm" style={{ flex:1 }} onClick={() => onOverride(int.id)}>⚡ Override</button>
        </div>
      )}
    </div>
  );
}

export default function SignalControl({ intersections, activeSignals }) {
  const [filter, setFilter] = useState('all');
  const [adjustments, setAdjustments] = useState({});
  const [overrides, setOverrides] = useState({});
  const [notification, setNotification] = useState(null);

  const handleAdjust = (id, time) => {
    setAdjustments(p => ({ ...p, [id]: time }));
    showNotification(`✅ Green time updated to ${time}s`);
  };
  const handleOverride = (id) => {
    setOverrides(p => ({ ...p, [id]: !p[id] }));
    showNotification(`⚡ Signal override ${overrides[id] ? 'removed' : 'applied'}`);
  };
  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const filtered = filter === 'all' ? intersections
    : filter === 'jammed' ? intersections.filter(i => i.congestion > 80)
    : filter === 'heavy'  ? intersections.filter(i => i.congestion > 60 && i.congestion <= 80)
    : intersections.filter(i => i.congestion <= 60);

  const jammed = intersections.filter(i => i.congestion > 80).length;
  const heavy  = intersections.filter(i => i.congestion > 60 && i.congestion <= 80).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', paddingTop: '24px' }}>

      {/* Notification */}
      {notification && (
        <div style={{
          position: 'fixed', top: '80px', right: '24px', zIndex: 9000,
          padding: '12px 20px', borderRadius: '10px',
          background: 'var(--surf)', border: '1px solid var(--bdr2)',
          boxShadow: 'var(--sh2)', fontFamily: 'var(--fm)', fontSize: '13px',
          animation: 'fadeIn .3s ease',
          color: 'var(--cyan)',
        }}>{notification}</div>
      )}

      {/* Header */}
      <div>
        <span className="section-tag">// ADAPTIVE SIGNAL MANAGEMENT</span>
        <h1 className="section-title">Signal <em style={{ fontStyle:'normal', background:'linear-gradient(135deg,var(--green),var(--cyan))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>Control</em></h1>
      </div>

      {/* Summary stats */}
      <div className="grid-4">
        {[
          { label:'TOTAL SIGNALS',  val: intersections.length, color:'var(--cyan)',   icon:'🚦' },
          { label:'JAMMED',         val: jammed,                color:'var(--red)',    icon:'🔴' },
          { label:'HEAVY TRAFFIC',  val: heavy,                 color:'var(--yellow)', icon:'🟡' },
          { label:'OVERRIDES ACTIVE', val: Object.values(overrides).filter(Boolean).length, color:'var(--purple)', icon:'⚡' },
        ].map(s => (
          <div key={s.label} className="card" style={{ borderColor:`${s.color}22` }}>
            <div className="card-glow" style={{ background:`radial-gradient(ellipse at 50% 0%,${s.color}08,transparent 70%)` }} />
            <div style={{ fontFamily:'var(--fm)', fontSize:'11px', color:'var(--txt2)', marginBottom:'8px' }}>{s.icon} {s.label}</div>
            <div style={{ fontFamily:'var(--fd)', fontSize:'2.4rem', color:s.color, lineHeight:1 }}>{s.val}</div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        {[['all','All Signals'],['jammed','🔴 Jammed'],['heavy','🟡 Heavy'],['normal','🟢 Normal']].map(([v,l]) => (
          <button key={v} className={`btn btn-sm ${filter===v?'btn-primary':'btn-outline'}`} onClick={()=>setFilter(v)}>{l}</button>
        ))}
        <div style={{ marginLeft:'auto', fontFamily:'var(--fm)', fontSize:'12px', color:'var(--txt3)', alignSelf:'center' }}>
          Showing {filtered.length} of {intersections.length} signals
        </div>
      </div>

      {/* Signal cards grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
        {filtered.map(int => (
          <SignalCard
            key={int.id}
            int={int}
            signalState={overrides[int.id] ? 'green' : activeSignals[int.id] || 'green'}
            onAdjust={handleAdjust}
            onOverride={handleOverride}
          />
        ))}
      </div>
    </div>
  );
}
