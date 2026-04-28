import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { getTrafficLevel } from '../data/mockData';

// Fix leaflet icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function createIcon(color, size = 14) {
  return L.divIcon({
    className: '',
    html: `<div style="
      width:${size}px;height:${size}px;border-radius:50%;
      background:${color};
      border:2px solid rgba(255,255,255,0.8);
      box-shadow:0 0 12px ${color},0 0 24px ${color}40;
    "></div>`,
    iconSize: [size, size],
    iconAnchor: [size/2, size/2],
  });
}

function incidentIcon(color) {
  return L.divIcon({
    className: '',
    html: `<div style="
      width:20px;height:20px;border-radius:50%;
      background:${color}30;border:2px solid ${color};
      display:flex;align-items:center;justify-content:center;
      font-size:10px;animation:pulse 1.5s infinite;
    ">⚠</div>`,
    iconSize: [20, 20], iconAnchor: [10, 10],
  });
}

function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => { map.setView(center, map.getZoom()); }, [center, map]);
  return null;
}

export default function MapView({ intersections, incidents, overallCongestion, trafficLevel }) {
  const [selectedZone,   setSelectedZone]   = useState('All');
  const [showIncidents,  setShowIncidents]  = useState(true);
  const [showCircles,    setShowCircles]    = useState(true);
  const [mapStyle,       setMapStyle]       = useState('dark');
  const center = [28.4744, 77.5040];

  const filtered = selectedZone === 'All'
    ? intersections
    : intersections.filter(i => i.zone === selectedZone);

  const activeIncidents = incidents.filter(i => i.status === 'Active');

  const tileLayers = {
    dark:      'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    street:    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', paddingTop: '24px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span className="section-tag">// GEOGRAPHIC VIEW</span>
          <h1 className="section-title">Live <em style={{ fontStyle:'normal', background:'linear-gradient(135deg,var(--cyan),#a78bfa)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>Traffic Map</em></h1>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {['dark','satellite','street'].map(s => (
            <button key={s} className={`btn btn-sm ${mapStyle === s ? 'btn-primary' : 'btn-outline'}`} onClick={() => setMapStyle(s)}>
              {s === 'dark' ? '🌙' : s === 'satellite' ? '🛰' : '🗺'} {s}
            </button>
          ))}
          <button className={`btn btn-sm ${showCircles ? 'btn-primary' : 'btn-outline'}`} onClick={() => setShowCircles(p => !p)}>
            🔵 Heatmap
          </button>
          <button className={`btn btn-sm ${showIncidents ? 'btn-primary' : 'btn-outline'}`} onClick={() => setShowIncidents(p => !p)}>
            ⚠ Incidents
          </button>
        </div>
      </div>

      {/* Map + sidebar */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '20px', height: '600px' }}>

        {/* Map */}
        <div className="card" style={{ padding: 0, overflow: 'hidden', height: '600px' }}>
          <MapContainer center={center} zoom={13} style={{ width: '100%', height: '100%' }} zoomControl={true}>
            <TileLayer url={tileLayers[mapStyle]} attribution="" />
            <MapUpdater center={center} />

            {filtered.map(int => {
              const level = getTrafficLevel(int.congestion);
              return (
                <React.Fragment key={int.id}>
                  {showCircles && (
                    <Circle
                      center={[int.lat, int.lng]}
                      radius={int.congestion * 5}
                      pathOptions={{ color: level.color, fillColor: level.color, fillOpacity: 0.15, weight: 1 }}
                    />
                  )}
                  <Marker position={[int.lat, int.lng]} icon={createIcon(level.color, 14 + Math.floor(int.congestion / 20))}>
                    <Popup>
                      <div style={{ fontFamily: 'var(--fb)', minWidth: '200px' }}>
                        <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '8px' }}>{int.name}</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '12px' }}>
                          <div>🚦 Congestion: <strong style={{ color: level.color }}>{int.congestion}%</strong></div>
                          <div>⚡ Avg Speed: <strong>{int.avgSpeed} km/h</strong></div>
                          <div>🚗 Vehicles: <strong>{int.total}</strong></div>
                          <div>🟢 Green Time: <strong>{int.greenTime}s</strong></div>
                          <div>📍 Zone: <strong>{int.zone}</strong></div>
                        </div>
                        <div style={{ marginTop: '8px', padding: '4px 8px', borderRadius: '6px', background: level.bg, color: level.color, fontSize: '11px', textAlign: 'center' }}>
                          {level.label}
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                </React.Fragment>
              );
            })}

            {showIncidents && activeIncidents.map(inc => (
              <Marker key={inc.id} position={[inc.lat, inc.lng]} icon={incidentIcon(inc.color)}>
                <Popup>
                  <div style={{ fontFamily: 'var(--fb)', minWidth: '180px' }}>
                    <div style={{ fontSize: '18px', marginBottom: '6px' }}>{inc.icon}</div>
                    <div style={{ fontWeight: 700, marginBottom: '6px' }}>{inc.label}</div>
                    <div style={{ fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <div>📍 {inc.location}</div>
                      <div>⚠ Severity: <strong style={{ color: inc.color }}>{inc.severity}</strong></div>
                      <div>🕐 Time: {inc.time}</div>
                      <div>👮 Responders: {inc.responders}</div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', height: '600px', overflowY: 'auto' }}>
          {/* Legend */}
          <div className="card">
            <div className="card-glow" />
            <div className="card-title"><span>◈</span> TRAFFIC LEGEND</div>
            {[['var(--green)','Free Flow','0–30%'], ['var(--yellow)','Moderate','31–60%'], ['var(--red)','Heavy','61–85%'], ['var(--rose)','Jammed','86–100%']].map(([c,l,r]) => (
              <div key={l} style={{ display:'flex', alignItems:'center', gap:'10px', marginBottom:'8px', fontFamily:'var(--fm)', fontSize:'11px' }}>
                <div style={{ width:10, height:10, borderRadius:'50%', background:c, boxShadow:`0 0 6px ${c}`, flexShrink:0 }} />
                <span style={{ color:'var(--txt2)', flex:1 }}>{l}</span>
                <span style={{ color:'var(--txt3)' }}>{r}</span>
              </div>
            ))}
          </div>

          {/* Active incidents sidebar */}
          <div className="card" style={{ flex: 1 }}>
            <div className="card-glow" />
            <div className="card-title"><span>🚨</span> ACTIVE ({activeIncidents.length})</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {activeIncidents.length === 0 ? (
                <div style={{ color:'var(--txt3)', fontFamily:'var(--fm)', fontSize:'11px', textAlign:'center', padding:'20px' }}>No active incidents</div>
              ) : activeIncidents.slice(0,8).map(inc => (
                <div key={inc.id} style={{
                  padding:'10px', borderRadius:'10px',
                  background:`${inc.color}08`, border:`1px solid ${inc.color}20`,
                }}>
                  <div style={{ display:'flex', gap:'8px', alignItems:'flex-start' }}>
                    <span style={{ fontSize:'16px' }}>{inc.icon}</span>
                    <div>
                      <div style={{ fontFamily:'var(--fm)', fontSize:'11px', color:'var(--txt)', marginBottom:'3px' }}>{inc.label}</div>
                      <div style={{ fontFamily:'var(--fm)', fontSize:'10px', color:'var(--txt3)' }}>{inc.location}</div>
                      <div style={{ marginTop:'4px', padding:'2px 7px', borderRadius:'4px', display:'inline-block', background:`${inc.color}15`, color:inc.color, fontFamily:'var(--fm)', fontSize:'9px' }}>
                        {inc.severity}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
