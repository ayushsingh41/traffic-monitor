import React, { useEffect, useState } from 'react';

export default function Loader({ onDone }) {
  const [progress, setProgress] = useState(0);
  const [step,     setStep]     = useState(0);

  const steps = [
    'Initializing Traffic Network...',
    'Loading Intersection Data...',
    'Connecting to Sensor Grid...',
    'Calibrating Signal Controllers...',
    'Starting Live Simulation...',
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(p => {
        const next = p + Math.random() * 12 + 3;
        if (next >= 100) {
          clearInterval(interval);
          setTimeout(onDone, 600);
          return 100;
        }
        setStep(Math.floor((next / 100) * steps.length));
        return next;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [onDone]);

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'var(--bg)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexDirection: 'column', gap: '32px', zIndex: 10000,
    }}>
      {/* Animated rings */}
      <div style={{ position: 'relative', width: 160, height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {[0,1,2].map(i => (
          <div key={i} style={{
            position: 'absolute',
            width: 160 - i * 30, height: 160 - i * 30,
            borderRadius: '50%',
            border: `1px solid rgba(0,217,255,${0.4 - i * 0.1})`,
            animation: `spin ${2 + i}s linear infinite ${i % 2 === 0 ? '' : 'reverse'}`,
          }} />
        ))}
        <div style={{
          width: 70, height: 70, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,217,255,0.3), transparent)',
          border: '2px solid var(--cyan)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '28px',
          animation: 'pulse 2s ease-in-out infinite',
        }}>🚦</div>
      </div>

      {/* Title */}
      <div style={{ textAlign: 'center' }}>
        <div style={{
          fontFamily: 'var(--fd)', fontSize: 'clamp(2.5rem,6vw,4rem)',
          letterSpacing: '10px',
          background: 'linear-gradient(90deg, var(--cyan), var(--indigo))',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>TRAFFICIQ</div>
        <div style={{ fontFamily: 'var(--fm)', fontSize: '11px', color: 'var(--txt2)', letterSpacing: '4px', marginTop: '8px' }}>
          INTELLIGENT TRAFFIC MONITOR
        </div>
      </div>

      {/* Progress */}
      <div style={{ width: 320, textAlign: 'center' }}>
        <div style={{ fontFamily: 'var(--fm)', fontSize: '12px', color: 'var(--txt2)', marginBottom: '12px', minHeight: '20px' }}>
          {steps[Math.min(step, steps.length - 1)]}
        </div>
        <div style={{ height: '2px', background: 'var(--surf2)', borderRadius: '2px', overflow: 'hidden', marginBottom: '10px' }}>
          <div style={{
            height: '100%', width: `${progress}%`,
            background: 'linear-gradient(90deg, var(--cyan), var(--indigo))',
            transition: 'width .1s linear',
            borderRadius: '2px',
          }} />
        </div>
        <div style={{ fontFamily: 'var(--fm)', fontSize: '24px', color: 'var(--cyan)', fontWeight: '600' }}>
          {Math.round(progress)}%
        </div>
      </div>

      {/* Bottom grid lines */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: -1,
        backgroundImage: 'linear-gradient(rgba(0,217,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,217,255,0.03) 1px, transparent 1px)',
        backgroundSize: '60px 60px',
      }} />
    </div>
  );
}
