// ============================================
// useSimulation — Real-time traffic simulation
// ============================================
import { useState, useEffect, useCallback, useRef } from 'react';
import {
  generateVehicleCounts,
  generateIncident,
  generateHourlyData,
  generateWeeklyData,
  INTERSECTIONS,
  getTrafficLevel,
} from '../data/mockData';

export function useSimulation() {
  const [isRunning,    setIsRunning]    = useState(true);
  const [speed,        setSpeed]        = useState(1);
  const [intersections,setIntersections]= useState(() => generateVehicleCounts());
  const [incidents,    setIncidents]    = useState([]);
  const [alerts,       setAlerts]       = useState([]);
  const [hourlyData,   setHourlyData]   = useState(() => generateHourlyData());
  const [weeklyData]                    = useState(() => generateWeeklyData());
  const [totalVehicles,setTotalVehicles]= useState(0);
  const [avgSpeed,     setAvgSpeed]     = useState(0);
  const [activeSignals,setActiveSignals]= useState({});
  const tickRef = useRef(null);
  const incidentTimerRef = useRef(null);

  // Update intersections every tick
  const tick = useCallback(() => {
    setIntersections(prev => prev.map(int => {
      const delta      = (Math.random() - 0.5) * 12;
      const newCong    = Math.max(0, Math.min(100, int.congestion + delta));
      const newSpeed   = Math.max(5, Math.min(80, 80 - newCong * 0.7 + Math.random() * 10));
      const newGreen   = Math.max(10, Math.min(90, int.greenTime + (Math.random() - 0.5) * 8));
      const newCounts  = int.counts.map(v => ({
        ...v,
        count: Math.max(0, v.count + Math.floor((Math.random() - 0.5) * 20)),
      }));
      return {
        ...int,
        congestion: Math.round(newCong),
        avgSpeed:   Math.round(newSpeed),
        greenTime:  Math.round(newGreen),
        counts:     newCounts,
        total:      newCounts.reduce((a, b) => a + b.count, 0),
      };
    }));

    // Update signal states
    setActiveSignals(prev => {
      const next = { ...prev };
      INTERSECTIONS.forEach(int => {
        const states = ['green', 'yellow', 'red'];
        const current = next[int.id] || 'green';
        if (Math.random() < 0.15) {
          const idx = states.indexOf(current);
          next[int.id] = states[(idx + 1) % states.length];
        }
      });
      return next;
    });
  }, []);

  // Compute aggregates
  useEffect(() => {
    const total = intersections.reduce((a, b) => a + b.total, 0);
    const avg   = intersections.reduce((a, b) => a + b.avgSpeed, 0) / intersections.length;
    setTotalVehicles(total);
    setAvgSpeed(Math.round(avg));
  }, [intersections]);

  // Main simulation loop
  useEffect(() => {
    if (!isRunning) { clearInterval(tickRef.current); return; }
    const ms = Math.max(200, 1000 / speed);
    tickRef.current = setInterval(tick, ms);
    return () => clearInterval(tickRef.current);
  }, [isRunning, speed, tick]);

  // Random incident generator
  useEffect(() => {
    if (!isRunning) { clearInterval(incidentTimerRef.current); return; }
    incidentTimerRef.current = setInterval(() => {
      if (Math.random() < 0.3) {
        const incident = generateIncident(INTERSECTIONS);
        setIncidents(prev => [incident, ...prev].slice(0, 20));
        setAlerts(prev => [{
          id:      incident.id,
          message: `${incident.icon} ${incident.label} at ${incident.location}`,
          type:    incident.severity === 'Critical' ? 'critical' : incident.severity === 'High' ? 'warning' : 'info',
          time:    incident.time,
        }, ...prev].slice(0, 8));
      }
    }, 8000 / speed);
    return () => clearInterval(incidentTimerRef.current);
  }, [isRunning, speed]);

  // Dismiss alert
  const dismissAlert = useCallback(id => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  }, []);

  // Resolve incident
  const resolveIncident = useCallback(id => {
    setIncidents(prev => prev.map(i => i.id === id ? { ...i, status: 'Resolved' } : i));
  }, []);

  // Add manual incident
  const addIncident = useCallback(incident => {
    setIncidents(prev => [incident, ...prev].slice(0, 20));
    setAlerts(prev => [{
      id:      incident.id,
      message: `${incident.icon} Manual: ${incident.label} at ${incident.location}`,
      type:    'warning',
      time:    new Date().toLocaleTimeString(),
    }, ...prev].slice(0, 8));
  }, []);

  // Refresh hourly data
  useEffect(() => {
    const t = setInterval(() => { setHourlyData(generateHourlyData()); }, 30000);
    return () => clearInterval(t);
  }, []);

  const overallCongestion = Math.round(
    intersections.reduce((a, b) => a + b.congestion, 0) / intersections.length
  );

  return {
    isRunning, setIsRunning,
    speed, setSpeed,
    intersections,
    incidents, resolveIncident, addIncident,
    alerts, dismissAlert,
    hourlyData, weeklyData,
    totalVehicles, avgSpeed,
    overallCongestion,
    activeSignals,
    trafficLevel: getTrafficLevel(overallCongestion),
  };
}
