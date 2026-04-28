import React, { useState } from 'react';
import { useSimulation } from './hooks/useSimulation';
import Navbar        from './components/Navbar';
import Loader        from './components/Loader';
import Dashboard     from './components/Dashboard';
import MapView       from './components/MapView';
import SignalControl from './components/SignalControl';
import IncidentManager from './components/IncidentManager';
import Analytics     from './components/Analytics';
import AlertBanner   from './components/AlertBanner';
import './App.css';

export default function App() {
  const [loaded,      setLoaded]      = useState(false);
  const [activeTab,   setActiveTab]   = useState('dashboard');

  const sim = useSimulation();

  const tabs = [
    { id: 'dashboard', label: 'Dashboard',  icon: '⬡' },
    { id: 'map',       label: 'Live Map',   icon: '◎' },
    { id: 'signals',   label: 'Signals',    icon: '◈' },
    { id: 'incidents', label: 'Incidents',  icon: '⚠' },
    { id: 'analytics', label: 'Analytics',  icon: '◱' },
  ];

  if (!loaded) return <Loader onDone={() => setLoaded(true)} />;

  return (
    <div className="app">
      {/* Ambient orbs */}
      <div className="app-orb orb1"></div>
      <div className="app-orb orb2"></div>
      <div className="app-orb orb3"></div>

      {/* Scanline effect */}
      <div className="scanline"></div>

      <Navbar
        tabs={tabs}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isRunning={sim.isRunning}
        setIsRunning={sim.setIsRunning}
        speed={sim.speed}
        setSpeed={sim.setSpeed}
        overallCongestion={sim.overallCongestion}
        trafficLevel={sim.trafficLevel}
      />

      <AlertBanner alerts={sim.alerts} dismissAlert={sim.dismissAlert} />

      <main className="main-content">
        {activeTab === 'dashboard'  && <Dashboard  {...sim} setActiveTab={setActiveTab} />}
        {activeTab === 'map'        && <MapView     {...sim} />}
        {activeTab === 'signals'    && <SignalControl {...sim} />}
        {activeTab === 'incidents'  && <IncidentManager {...sim} />}
        {activeTab === 'analytics'  && <Analytics   {...sim} />}
      </main>

      <footer className="app-footer">
        <span className="footer-brand"><span>Traffic</span>IQ</span>
        <span>Real-time Intelligent Traffic Management System</span>
        <span className="footer-live"><span className="live-dot"></span> LIVE</span>
      </footer>
    </div>
  );
}
