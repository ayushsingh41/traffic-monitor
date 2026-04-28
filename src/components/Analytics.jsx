import React, { useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  PieChart, Pie, Cell, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, XAxis, YAxis, Tooltip, Legend,
  ResponsiveContainer, CartesianGrid,
} from 'recharts';
import { VEHICLE_TYPES, getTrafficLevel } from '../data/mockData';

const T = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'var(--surf)', border:'1px solid var(--bdr2)', borderRadius:'10px', padding:'12px 16px', fontFamily:'var(--fm)', fontSize:'12px' }}>
      <div style={{ color:'var(--txt2)', marginBottom:'8px' }}>{label}</div>
      {payload.map((p,i) => <div key={i} style={{ color:p.color, marginBottom:'3px' }}>{p.name}: <strong>{typeof p.value === 'number' ? p.value.toLocaleString() : p.value}</strong></div>)}
    </div>
  );
};

const COLORS = ['#00d9ff','#22c55e','#f5a623','#a855f7','#f43f5e'];

export default function Analytics({ hourlyData, weeklyData, intersections, incidents }) {
  const [period, setPeriod] = useState('24h');

  // Vehicle type totals
  const vehicleData = VEHICLE_TYPES.map(v => {
    const total = intersections.reduce((acc, int) => {
      const found = int.counts.find(c => c.type === v.type);
      return acc + (found ? found.count : 0);
    }, 0);
    return { name: v.type, value: total, color: v.color, icon: v.icon };
  });

  // Incident type distribution
  const incidentDist = incidents.reduce((acc, inc) => {
    acc[inc.label] = (acc[inc.label] || 0) + 1;
    return acc;
  }, {});
  const incidentData = Object.entries(incidentDist).map(([name, value]) => ({ name, value }));

  // Intersection performance for radar
  const radarData = intersections.slice(0, 6).map(int => ({
    name: int.name.split(' ')[0],
    congestion:  int.congestion,
    speed:       int.avgSpeed,
    vehicles:    Math.round(int.total / 10),
    greenTime:   int.greenTime,
  }));

  // Hourly density heatmap data
  const heatmapData = hourlyData.map(h => ({
    ...h,
    level: getTrafficLevel(h.density).label,
    color: getTrafficLevel(h.density).color,
  }));

  const avgCongestion = Math.round(intersections.reduce((a,b) => a + b.congestion, 0) / intersections.length);
  const avgSpeed      = Math.round(intersections.reduce((a,b) => a + b.avgSpeed, 0) / intersections.length);
  const totalVehicles = intersections.reduce((a,b) => a + b.total, 0);
  const activeIncidents = incidents.filter(i => i.status === 'Active').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', paddingTop: '24px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span className="section-tag">// DATA ANALYTICS</span>
          <h1 className="section-title">Traffic <em style={{ fontStyle:'normal', background:'linear-gradient(135deg,var(--purple),var(--cyan))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>Analytics</em></h1>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {['24h','7d'].map(p => (
            <button key={p} className={`btn btn-sm ${period===p?'btn-primary':'btn-outline'}`} onClick={()=>setPeriod(p)}>{p}</button>
          ))}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid-4">
        {[
          { l:'AVG CONGESTION', v:`${avgCongestion}%`, c:'var(--yellow)',  i:'📊' },
          { l:'AVG SPEED',      v:`${avgSpeed} km/h`,  c:'var(--green)',   i:'⚡' },
          { l:'TOTAL VEHICLES', v:totalVehicles.toLocaleString(), c:'var(--cyan)', i:'🚗' },
          { l:'ACTIVE INCIDENTS',v:activeIncidents,    c:'var(--red)',     i:'🚨' },
        ].map(s => (
          <div key={s.l} className="card" style={{ borderColor:`${s.c}22` }}>
            <div className="card-glow" style={{ background:`radial-gradient(ellipse at 50% 0%,${s.c}08,transparent 70%)` }} />
            <div style={{ fontFamily:'var(--fm)', fontSize:'11px', color:'var(--txt2)', marginBottom:'8px' }}>{s.i} {s.l}</div>
            <div style={{ fontFamily:'var(--fd)', fontSize:'2.2rem', color:s.c, lineHeight:1 }}>{s.v}</div>
          </div>
        ))}
      </div>

      {/* Row 1: Area chart + Pie */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '20px' }}>

        <div className="card">
          <div className="card-glow" />
          <div className="card-title"><span>◈</span> {period === '24h' ? 'HOURLY TRAFFIC FLOW' : 'WEEKLY OVERVIEW'}</div>
          <ResponsiveContainer width="100%" height={260}>
            {period === '24h' ? (
              <AreaChart data={hourlyData} margin={{top:10,right:10,bottom:0,left:-20}}>
                <defs>
                  {['vehicles','speed','density'].map((k,i) => (
                    <linearGradient key={k} id={`g${k}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor={COLORS[i]} stopOpacity={0.4} />
                      <stop offset="95%" stopColor={COLORS[i]} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="hour" tick={{fill:'var(--txt3)',fontSize:10,fontFamily:'var(--fm)'}} tickLine={false} axisLine={false} interval={3} />
                <YAxis tick={{fill:'var(--txt3)',fontSize:10,fontFamily:'var(--fm)'}} tickLine={false} axisLine={false} />
                <Tooltip content={<T/>} />
                <Legend wrapperStyle={{fontFamily:'var(--fm)',fontSize:'11px'}} />
                <Area type="monotone" dataKey="vehicles" name="Vehicles%" stroke={COLORS[0]} strokeWidth={2} fill={`url(#gvehicles)`} />
                <Area type="monotone" dataKey="speed"    name="Speed"      stroke={COLORS[1]} strokeWidth={2} fill={`url(#gspeed)`} />
                <Area type="monotone" dataKey="density"  name="Density"    stroke={COLORS[2]} strokeWidth={2} fill={`url(#gdensity)`} />
              </AreaChart>
            ) : (
              <BarChart data={weeklyData} margin={{top:10,right:10,bottom:0,left:-20}}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="day" tick={{fill:'var(--txt3)',fontSize:10,fontFamily:'var(--fm)'}} tickLine={false} axisLine={false} />
                <YAxis tick={{fill:'var(--txt3)',fontSize:10,fontFamily:'var(--fm)'}} tickLine={false} axisLine={false} />
                <Tooltip content={<T/>} />
                <Legend wrapperStyle={{fontFamily:'var(--fm)',fontSize:'11px'}} />
                <Bar dataKey="congestion" name="Congestion%" fill={COLORS[2]} radius={[4,4,0,0]} />
                <Bar dataKey="incidents"  name="Incidents"  fill={COLORS[4]} radius={[4,4,0,0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="card">
          <div className="card-glow" />
          <div className="card-title"><span>◎</span> VEHICLE DISTRIBUTION</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={vehicleData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                {vehicleData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} stroke="none" />
                ))}
              </Pie>
              <Tooltip content={<T/>} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
            {vehicleData.map(v => (
              <div key={v.name} style={{ display:'flex', alignItems:'center', gap:'5px', fontFamily:'var(--fm)', fontSize:'11px', color:'var(--txt2)' }}>
                <div style={{ width:8, height:8, borderRadius:'50%', background:v.color, flexShrink:0 }} />
                {v.icon} {v.name}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Radar + Line */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '20px' }}>

        {/* Radar chart */}
        <div className="card">
          <div className="card-glow" />
          <div className="card-title"><span>◈</span> INTERSECTION PERFORMANCE</div>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.06)" />
              <PolarAngleAxis dataKey="name" tick={{fill:'var(--txt3)',fontSize:10,fontFamily:'var(--fm)'}} />
              <Radar name="Congestion" dataKey="congestion" stroke="#ef4444" fill="#ef4444" fillOpacity={0.15} />
              <Radar name="Speed"      dataKey="speed"      stroke="#22c55e" fill="#22c55e" fillOpacity={0.15} />
              <Legend wrapperStyle={{fontFamily:'var(--fm)',fontSize:'11px'}} />
              <Tooltip content={<T/>} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Line chart — weekly speed trend */}
        <div className="card">
          <div className="card-glow" />
          <div className="card-title"><span>◈</span> WEEKLY SPEED & CONGESTION TREND</div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={weeklyData} margin={{top:10,right:10,bottom:0,left:-20}}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{fill:'var(--txt3)',fontSize:10,fontFamily:'var(--fm)'}} tickLine={false} axisLine={false} />
              <YAxis tick={{fill:'var(--txt3)',fontSize:10,fontFamily:'var(--fm)'}} tickLine={false} axisLine={false} />
              <Tooltip content={<T/>} />
              <Legend wrapperStyle={{fontFamily:'var(--fm)',fontSize:'11px'}} />
              <Line type="monotone" dataKey="avgSpeed"   name="Avg Speed"   stroke="#22c55e" strokeWidth={2} dot={{fill:'#22c55e',strokeWidth:0,r:4}} />
              <Line type="monotone" dataKey="congestion" name="Congestion%"  stroke="#ef4444" strokeWidth={2} dot={{fill:'#ef4444',strokeWidth:0,r:4}} />
              <Line type="monotone" dataKey="incidents"  name="Incidents"   stroke="#f5a623" strokeWidth={2} dot={{fill:'#f5a623',strokeWidth:0,r:4}} strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Hourly density heatmap */}
      <div className="card">
        <div className="card-glow" />
        <div className="card-title"><span>◈</span> 24H CONGESTION HEATMAP</div>
        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
          {heatmapData.map((h, i) => (
            <div key={i} title={`${h.hour}: ${h.density}% (${h.level})`} style={{
              flex: '1', minWidth: '30px', height: '60px',
              background: `${h.color}${Math.round(h.density * 2.55).toString(16).padStart(2,'0')}`,
              border: `1px solid ${h.color}30`, borderRadius: '6px',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end',
              padding: '4px 2px', cursor: 'default', transition: 'transform .2s',
            }}
              onMouseEnter={e => e.currentTarget.style.transform='scaleY(1.1)'}
              onMouseLeave={e => e.currentTarget.style.transform='scaleY(1)'}
            >
              <div style={{ fontFamily:'var(--fm)', fontSize:'8px', color:'rgba(255,255,255,0.6)', lineHeight:1 }}>{h.hour.split(':')[0]}</div>
            </div>
          ))}
        </div>
        <div style={{ display:'flex', gap:'16px', marginTop:'12px', fontFamily:'var(--fm)', fontSize:'11px', color:'var(--txt3)' }}>
          {[['#22c55e','Free Flow'],['#f5a623','Moderate'],['#ef4444','Heavy'],['#f43f5e','Jammed']].map(([c,l]) => (
            <div key={l} style={{ display:'flex', alignItems:'center', gap:'6px' }}>
              <div style={{ width:10, height:10, borderRadius:'2px', background:c }} />
              {l}
            </div>
          ))}
        </div>
      </div>

      {/* Intersection table */}
      <div className="card">
        <div className="card-glow" />
        <div className="card-title"><span>◈</span> FULL INTERSECTION REPORT</div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontFamily:'var(--fm)', fontSize:'12px' }}>
            <thead>
              <tr style={{ borderBottom:'1px solid var(--bdr)' }}>
                {['#','Intersection','Zone','Congestion','Speed','Vehicles','Status'].map(h => (
                  <th key={h} style={{ padding:'10px 12px', textAlign:'left', color:'var(--txt3)', fontWeight:400, whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {intersections.map((int, i) => {
                const level = getTrafficLevel(int.congestion);
                return (
                  <tr key={int.id} style={{ borderBottom:'1px solid var(--bdr)', transition:'background .2s' }}
                    onMouseEnter={e => e.currentTarget.style.background='var(--bg3)'}
                    onMouseLeave={e => e.currentTarget.style.background='transparent'}
                  >
                    <td style={{ padding:'10px 12px', color:'var(--txt3)' }}>{i+1}</td>
                    <td style={{ padding:'10px 12px', color:'var(--txt)' }}>{int.name}</td>
                    <td style={{ padding:'10px 12px', color:'var(--txt2)' }}>{int.zone}</td>
                    <td style={{ padding:'10px 12px' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
                        <div style={{ width:60, height:4, background:'var(--bg3)', borderRadius:'4px', overflow:'hidden' }}>
                          <div style={{ height:'100%', width:`${int.congestion}%`, background:level.color, borderRadius:'4px' }} />
                        </div>
                        <span style={{ color:level.color }}>{int.congestion}%</span>
                      </div>
                    </td>
                    <td style={{ padding:'10px 12px', color:'var(--green)' }}>{int.avgSpeed} km/h</td>
                    <td style={{ padding:'10px 12px', color:'var(--txt2)' }}>{int.total.toLocaleString()}</td>
                    <td style={{ padding:'10px 12px' }}>
                      <span style={{ padding:'3px 10px', borderRadius:'100px', background:level.bg, color:level.color, fontSize:'10px' }}>
                        {level.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
