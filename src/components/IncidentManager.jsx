import React, { useState, useMemo } from 'react';
import { INCIDENT_TYPES, INTERSECTIONS } from '../data/mockData';

const SEVERITY_COLORS = { Low:'#22c55e', Medium:'#f5a623', High:'#ef4444', Critical:'#f43f5e' };

export default function IncidentManager({ incidents, resolveIncident, addIncident }) {
  const [filter,   setFilter]   = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [form,     setForm]     = useState({ type:'accident', location: INTERSECTIONS[0].name, severity:'Medium', description:'' });
  const [search,   setSearch]   = useState('');

  const filtered = useMemo(() => {
    let list = incidents;
    if (filter === 'active')   list = list.filter(i => i.status === 'Active');
    if (filter === 'resolved') list = list.filter(i => i.status === 'Resolved');
    if (filter === 'critical') list = list.filter(i => i.severity === 'Critical' && i.status === 'Active');
    if (search) list = list.filter(i => i.label.toLowerCase().includes(search.toLowerCase()) || i.location.toLowerCase().includes(search.toLowerCase()));
    return list;
  }, [incidents, filter, search]);

  const stats = useMemo(() => ({
    total:    incidents.length,
    active:   incidents.filter(i => i.status === 'Active').length,
    resolved: incidents.filter(i => i.status === 'Resolved').length,
    critical: incidents.filter(i => i.severity === 'Critical' && i.status === 'Active').length,
  }), [incidents]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const typeInfo = INCIDENT_TYPES.find(t => t.id === form.type);
    const locInfo  = INTERSECTIONS.find(l => l.name === form.location) || INTERSECTIONS[0];
    addIncident({
      id: Date.now(),
      type:     form.type,
      label:    typeInfo.label,
      icon:     typeInfo.icon,
      color:    typeInfo.color,
      location: form.location,
      lat:      locInfo.lat + (Math.random() - 0.5) * 0.01,
      lng:      locInfo.lng + (Math.random() - 0.5) * 0.01,
      severity: form.severity,
      time:     new Date().toLocaleTimeString(),
      status:   'Active',
      duration: 0,
      responders: Math.floor(Math.random() * 3) + 1,
      description: form.description,
    });
    setShowForm(false);
    setForm({ type: 'accident', location: INTERSECTIONS[0].name, severity: 'Medium', description: '' });
  };

  const inputStyle = {
    background: 'var(--bg3)', border: '1px solid var(--bdr2)', borderRadius: '8px',
    padding: '10px 14px', color: 'var(--txt)', fontFamily: 'var(--fm)', fontSize: '12px',
    outline: 'none', width: '100%', transition: 'border-color .2s',
  };
  const labelStyle = { fontFamily: 'var(--fm)', fontSize: '11px', color: 'var(--txt2)', display: 'block', marginBottom: '6px' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', paddingTop: '24px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span className="section-tag">// INCIDENT COMMAND CENTER</span>
          <h1 className="section-title">Incident <em style={{ fontStyle:'normal', background:'linear-gradient(135deg,var(--red),var(--rose))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>Manager</em></h1>
        </div>
        <button className="btn btn-danger" onClick={() => setShowForm(p => !p)}>
          {showForm ? '✕ Close' : '＋ Report Incident'}
        </button>
      </div>

      {/* Stats */}
      <div className="grid-4">
        {[
          { l:'TOTAL',    v:stats.total,    c:'var(--cyan)',   i:'📋' },
          { l:'ACTIVE',   v:stats.active,   c:'var(--yellow)', i:'⚠' },
          { l:'RESOLVED', v:stats.resolved, c:'var(--green)',  i:'✅' },
          { l:'CRITICAL', v:stats.critical, c:'var(--red)',    i:'🚨' },
        ].map(s => (
          <div key={s.l} className="card" style={{ borderColor:`${s.c}22` }}>
            <div className="card-glow" style={{ background:`radial-gradient(ellipse at 50% 0%,${s.c}08,transparent 70%)` }} />
            <div style={{ fontFamily:'var(--fm)', fontSize:'11px', color:'var(--txt2)', marginBottom:'8px' }}>{s.i} {s.l}</div>
            <div style={{ fontFamily:'var(--fd)', fontSize:'2.4rem', color:s.c, lineHeight:1 }}>{s.v}</div>
          </div>
        ))}
      </div>

      {/* Report Form */}
      {showForm && (
        <div className="card" style={{ borderColor: 'rgba(244,63,94,0.3)', animation: 'fadeUp .3s ease' }}>
          <div className="card-glow" style={{ background: 'radial-gradient(ellipse at 50% 0%,rgba(244,63,94,0.06),transparent 70%)' }} />
          <div className="card-title"><span>🚨</span> REPORT NEW INCIDENT</div>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={labelStyle}>Incident Type</label>
                <select value={form.type} onChange={e => setForm(p => ({...p, type:e.target.value}))} style={inputStyle}>
                  {INCIDENT_TYPES.map(t => <option key={t.id} value={t.id}>{t.icon} {t.label}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Location</label>
                <select value={form.location} onChange={e => setForm(p => ({...p, location:e.target.value}))} style={inputStyle}>
                  {INTERSECTIONS.map(l => <option key={l.id} value={l.name}>{l.name}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Severity</label>
                <select value={form.severity} onChange={e => setForm(p => ({...p, severity:e.target.value}))} style={inputStyle}>
                  {['Low','Medium','High','Critical'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle}>Description (optional)</label>
              <textarea value={form.description} onChange={e => setForm(p => ({...p, description:e.target.value}))}
                placeholder="Describe the incident..." rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" className="btn btn-danger">🚨 Submit Report</button>
              <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Filter + Search */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
        {[['all','All'],['active','Active'],['critical','🚨 Critical'],['resolved','✅ Resolved']].map(([v,l]) => (
          <button key={v} className={`btn btn-sm ${filter===v?'btn-primary':'btn-outline'}`} onClick={()=>setFilter(v)}>{l}</button>
        ))}
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="🔍 Search incidents..."
          style={{
            marginLeft: 'auto', background:'var(--surf)', border:'1px solid var(--bdr2)',
            borderRadius:'8px', padding:'9px 14px', color:'var(--txt)',
            fontFamily:'var(--fm)', fontSize:'12px', outline:'none', width:'220px',
          }}
        />
      </div>

      {/* Incidents list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {filtered.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '60px', color: 'var(--txt3)', fontFamily: 'var(--fm)', fontSize: '13px' }}>
            ✅ No incidents matching your filter
          </div>
        ) : filtered.map(inc => (
          <div key={inc.id} className="card" style={{
            borderColor: `${inc.color}22`,
            opacity: inc.status === 'Resolved' ? 0.6 : 1,
            transition: 'all .3s',
          }}>
            <div className="card-glow" style={{ background: `radial-gradient(ellipse at 50% 0%,${inc.color}06,transparent 70%)` }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              {/* Icon */}
              <div style={{
                width: 52, height: 52, borderRadius: '14px',
                background: `${inc.color}12`, border: `1px solid ${inc.color}30`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '24px', flexShrink: 0,
              }}>{inc.icon}</div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: '200px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px', flexWrap: 'wrap' }}>
                  <span style={{ fontFamily: 'var(--fm)', fontSize: '14px', fontWeight: 600, color: 'var(--txt)' }}>{inc.label}</span>
                  <span style={{
                    padding:'3px 9px', borderRadius:'100px',
                    background:`${SEVERITY_COLORS[inc.severity]}15`,
                    color: SEVERITY_COLORS[inc.severity],
                    fontFamily:'var(--fm)', fontSize:'10px',
                  }}>{inc.severity}</span>
                </div>
                <div style={{ fontFamily: 'var(--fm)', fontSize: '12px', color: 'var(--txt2)', marginBottom: '6px' }}>
                  📍 {inc.location}
                </div>
                <div style={{ display: 'flex', gap: '16px', fontFamily: 'var(--fm)', fontSize: '11px', color: 'var(--txt3)', flexWrap: 'wrap' }}>
                  <span>🕐 {inc.time}</span>
                  <span>👮 {inc.responders} responders</span>
                  {inc.duration > 0 && <span>⏱ {inc.duration} min</span>}
                  {inc.description && <span>📝 {inc.description}</span>}
                </div>
              </div>

              {/* Status + action */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end', flexShrink: 0 }}>
                <span style={{
                  padding:'5px 12px', borderRadius:'100px',
                  background: inc.status==='Resolved'?'rgba(34,197,94,0.1)':`${inc.color}12`,
                  color: inc.status==='Resolved'?'var(--green)':inc.color,
                  fontFamily:'var(--fm)', fontSize:'11px', display:'flex', alignItems:'center', gap:'5px',
                }}>
                  <span style={{ width:6, height:6, borderRadius:'50%', background:'currentColor', animation: inc.status==='Active'?'pulse 1.5s infinite':'' }} />
                  {inc.status}
                </span>
                {inc.status === 'Active' && (
                  <button className="btn btn-success btn-sm" onClick={() => resolveIncident(inc.id)}>
                    ✓ Resolve
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
