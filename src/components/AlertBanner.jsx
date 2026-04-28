import React from 'react';

const COLORS = {
  critical: { bg: 'rgba(244,63,94,0.12)', border: 'rgba(244,63,94,0.3)', color: '#f43f5e' },
  warning:  { bg: 'rgba(245,166,35,0.12)', border: 'rgba(245,166,35,0.3)', color: '#f5a623' },
  info:     { bg: 'rgba(0,217,255,0.08)',  border: 'rgba(0,217,255,0.2)',  color: '#00d9ff' },
};

export default function AlertBanner({ alerts, dismissAlert }) {
  if (!alerts || alerts.length === 0) return null;

  return (
    <div style={{
      position: 'sticky', top: '60px', zIndex: 999,
      padding: '8px 24px',
      background: 'rgba(2,5,9,0.95)',
      borderBottom: '1px solid var(--bdr)',
      display: 'flex', gap: '8px',
      overflowX: 'auto',
      scrollbarWidth: 'none',
    }}>
      {alerts.slice(0, 4).map(alert => {
        const c = COLORS[alert.type] || COLORS.info;
        return (
          <div key={alert.id} style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            padding: '7px 14px',
            background: c.bg, border: `1px solid ${c.border}`,
            borderRadius: '8px', flexShrink: 0,
            animation: 'fadeIn .3s ease',
          }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: c.color, animation: 'pulse 1.5s infinite' }} />
            <span style={{ fontFamily: 'var(--fm)', fontSize: '11px', color: c.color, whiteSpace: 'nowrap' }}>
              {alert.message}
            </span>
            <span style={{ fontFamily: 'var(--fm)', fontSize: '10px', color: 'var(--txt3)' }}>{alert.time}</span>
            <button onClick={() => dismissAlert(alert.id)} style={{
              color: 'var(--txt3)', fontSize: '14px', cursor: 'pointer',
              background: 'none', border: 'none', lineHeight: 1,
              transition: 'color .2s',
            }}
              onMouseEnter={e => e.target.style.color = c.color}
              onMouseLeave={e => e.target.style.color = 'var(--txt3)'}
            >×</button>
          </div>
        );
      })}
      {alerts.length > 4 && (
        <div style={{
          display: 'flex', alignItems: 'center', padding: '7px 14px',
          fontFamily: 'var(--fm)', fontSize: '11px', color: 'var(--txt3)',
          flexShrink: 0,
        }}>
          +{alerts.length - 4} more alerts
        </div>
      )}
    </div>
  );
}
