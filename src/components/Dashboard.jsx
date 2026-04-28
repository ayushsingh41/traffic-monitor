import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { getTrafficLevel, VEHICLE_TYPES } from '../data/mockData';

const StatCard = ({ icon, label, value, unit, color, change, bg }) => (
  <div className="stat-card" style={{ borderColor: `${color}22` }}>
    <div className="stat-card-glow" style={{ background: `radial-gradient(ellipse at 50% 0%, ${color}10, transparent 70%)` }} />
    <div className="stat-icon" style={{ background: `${color}15`, color }}>
      <span style={{ fontSize: '20px' }}>{icon}</span>
    </div>
    <div className="stat-label">{label}</div>
    <div className="stat-value" style={{ color }}>{value}<span style={{ fontSize: '1rem', color: 'var(--txt2)', marginLeft: 4 }}>{unit}</span></div>
    {change && (
      <div className="stat-change" style={{ color: change.startsWith('+') ? 'var(--green)' : 'var(--red)' }}>
        {change.startsWith('+') ? '↑' : '↓'} {change}
      </div>
    )}
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--surf)', border: '1px solid var(--bdr2)',
      borderRadius: '10px', padding: '12px 16px',
      fontFamily: 'var(--fm)', fontSize: '12px',
    }}>
      <div style={{ color: 'var(--txt2)', marginBottom: '8px' }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, marginBottom: '4px' }}>
          {p.name}: <strong>{p.value}</strong>
        </div>
      ))}
    </div>
  );
};

export default function Dashboard({ intersections, totalVehicles, avgSpeed, overallCongestion, trafficLevel, hourlyData, incidents, setActiveTab, isRunning }) {
  const activeIncidents  = useMemo(() => incidents.filter(i => i.status === 'Active').length, [incidents]);
  const criticalCount    = useMemo(() => incidents.filter(i => i.severity === 'Critical' && i.status === 'Active').length, [incidents]);
  const topCongested     = useMemo(() => [...intersections].sort((a,b) => b.congestion - a.congestion).slice(0, 5), [intersections]);
  const totalVehicleType = useMemo(() => {
    const map = {};
    VEHICLE_TYPES.forEach(v => { map[v.type] = 0; });
    intersections.forEach(int => int.counts.forEach(c => { map[c.type] = (map[c.type] || 0) + c.count; }));
    return Object.entries(map).map(([type, count]) => ({ type, count, ...VEHICLE_TYPES.find(v => v.type === type) }));
  }, [intersections]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', paddingTop: '24px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span className="section-tag">// LIVE OVERVIEW</span>
          <h1 className="section-title">Traffic <em style={{ fontStyle: 'normal', background: 'linear-gradient(135deg,var(--cyan),#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Dashboard</em></h1>
          <p style={{ color: 'var(--txt2)', fontFamily: 'var(--fm)', fontSize: '12px', marginTop: '6px' }}>
            Greater Noida Traffic Network — {intersections.length} Intersections Active
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn btn-outline btn-sm" onClick={() => setActiveTab('map')}>🗺 Live Map</button>
          <button className="btn btn-outline btn-sm" onClick={() => setActiveTab('incidents')}>⚠ Incidents</button>
          <button className="btn btn-primary btn-sm" onClick={() => setActiveTab('analytics')}>📊 Analytics</button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid-4">
        <StatCard icon="🚗" label="TOTAL VEHICLES"   value={totalVehicles.toLocaleString()} color="var(--cyan)"   change="+4.2% vs last hour" />
        <StatCard icon="⚡" label="AVG SPEED"         value={avgSpeed}   unit="km/h"           color="var(--green)"  change={avgSpeed > 40 ? '+good' : '-slow'} />
        <StatCard icon="📊" label="CONGESTION"        value={overallCongestion} unit="%"        color={trafficLevel?.color || 'var(--yellow)'} change={`${trafficLevel?.label}`} />
        <StatCard icon="🚨" label="ACTIVE INCIDENTS"  value={activeIncidents}                   color={criticalCount > 0 ? 'var(--red)' : 'var(--yellow)'} change={criticalCount > 0 ? `${criticalCount} CRITICAL` : 'Monitoring'} />
      </div>

      {/* Main content row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '20px' }}>

        {/* Traffic flow chart */}
        <div className="card">
          <div className="card-glow" />
          <div className="card-title"><span>◈</span> TRAFFIC FLOW — 24 HOURS</div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={hourlyData} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="gVehicles" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#00d9ff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00d9ff" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gSpeed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#22c55e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="hour" tick={{ fill: 'var(--txt3)', fontSize: 10, fontFamily: 'var(--fm)' }} tickLine={false} axisLine={false} interval={3} />
              <YAxis tick={{ fill: 'var(--txt3)', fontSize: 10, fontFamily: 'var(--fm)' }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="vehicles" name="Vehicles %" stroke="#00d9ff" strokeWidth={2} fill="url(#gVehicles)" />
              <Area type="monotone" dataKey="speed"    name="Avg Speed"  stroke="#22c55e" strokeWidth={2} fill="url(#gSpeed)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Vehicle type distribution */}
        <div className="card">
          <div className="card-glow" />
          <div className="card-title"><span>◈</span> VEHICLE TYPES</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {totalVehicleType.map(v => {
              const max = Math.max(...totalVehicleType.map(x => x.count));
              const pct = Math.round((v.count / max) * 100);
              return (
                <div key={v.type}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--fm)', fontSize: '12px', marginBottom: '6px' }}>
                    <span style={{ color: 'var(--txt2)' }}>{v.icon} {v.type}</span>
                    <span style={{ color: v.color }}>{v.count.toLocaleString()}</span>
                  </div>
                  <div className="progress-wrap">
                    <div className="progress-fill" style={{ width: `${pct}%`, background: v.color, boxShadow: `0 0 8px ${v.color}` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Bottom row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

        {/* Top congested intersections */}
        <div className="card">
          <div className="card-glow" />
          <div className="card-title"><span>⚠</span> MOST CONGESTED INTERSECTIONS</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {topCongested.map((int, i) => {
              const level = getTrafficLevel(int.congestion);
              return (
                <div key={int.id} style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '12px', borderRadius: '10px',
                  background: 'var(--bg3)', border: '1px solid var(--bdr)',
                  transition: 'border-color .3s',
                }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: '8px',
                    background: `${level.color}15`, color: level.color,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'var(--fd)', fontSize: '16px', flexShrink: 0,
                  }}>{i + 1}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: 'var(--fm)', fontSize: '12px', color: 'var(--txt)', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {int.name}
                    </div>
                    <div className="progress-wrap" style={{ height: '4px' }}>
                      <div className="progress-fill" style={{ width: `${int.congestion}%`, background: level.color }} />
                    </div>
                  </div>
                  <div style={{ fontFamily: 'var(--fm)', fontSize: '13px', color: level.color, flexShrink: 0 }}>
                    {int.congestion}%
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent incidents */}
        <div className="card">
          <div className="card-glow" />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div className="card-title" style={{ margin: 0 }}><span>🚨</span> RECENT INCIDENTS</div>
            <button className="btn btn-outline btn-sm" onClick={() => setActiveTab('incidents')}>View All</button>
          </div>
          {incidents.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--txt3)', fontFamily: 'var(--fm)', fontSize: '12px' }}>
              No incidents reported
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '260px', overflowY: 'auto' }}>
              {incidents.slice(0, 5).map(inc => (
                <div key={inc.id} style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '10px 12px', borderRadius: '10px',
                  background: inc.status === 'Resolved' ? 'rgba(34,197,94,0.05)' : `${inc.color}10`,
                  border: `1px solid ${inc.status === 'Resolved' ? 'rgba(34,197,94,0.15)' : inc.color + '25'}`,
                  opacity: inc.status === 'Resolved' ? 0.6 : 1,
                }}>
                  <span style={{ fontSize: '18px' }}>{inc.icon}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: 'var(--fm)', fontSize: '12px', color: 'var(--txt)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {inc.label} — {inc.location}
                    </div>
                    <div style={{ fontFamily: 'var(--fm)', fontSize: '10px', color: 'var(--txt3)', marginTop: '2px' }}>
                      {inc.time} · {inc.severity}
                    </div>
                  </div>
                  <span style={{
                    padding: '3px 8px', borderRadius: '100px',
                    background: inc.status === 'Resolved' ? 'rgba(34,197,94,0.15)' : `${inc.color}15`,
                    color: inc.status === 'Resolved' ? 'var(--green)' : inc.color,
                    fontFamily: 'var(--fm)', fontSize: '10px',
                  }}>{inc.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Intersection grid */}
      <div className="card">
        <div className="card-glow" />
        <div className="card-title"><span>◎</span> INTERSECTION STATUS — REAL TIME</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '12px' }}>
          {intersections.map(int => {
            const level = getTrafficLevel(int.congestion);
            return (
              <div key={int.id} style={{
                padding: '14px', borderRadius: '12px',
                background: 'var(--bg3)', border: `1px solid ${level.color}22`,
                transition: 'all .3s',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <div style={{ fontFamily: 'var(--fm)', fontSize: '11px', color: 'var(--txt2)', lineHeight: 1.4 }}>{int.name}</div>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: level.color, animation: 'pulse 1.5s infinite', flexShrink: 0, marginTop: '2px' }} />
                </div>
                <div className="progress-wrap" style={{ marginBottom: '8px' }}>
                  <div className="progress-fill" style={{ width: `${int.congestion}%`, background: level.color, boxShadow: `0 0 6px ${level.color}` }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--fm)', fontSize: '11px' }}>
                  <span style={{ color: level.color }}>{int.congestion}%</span>
                  <span style={{ color: 'var(--txt3)' }}>{int.avgSpeed} km/h</span>
                  <span style={{ color: 'var(--txt3)' }}>{int.total} veh</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
