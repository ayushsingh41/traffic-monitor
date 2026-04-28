// ============================================
// TRAFFICIQ — MOCK DATA & SIMULATION DATA
// ============================================

// Greater Noida intersections (real coordinates)
export const INTERSECTIONS = [
  { id: 1,  name: "Alpha 1 Junction",        lat: 28.4744, lng: 77.5040, zone: "Alpha",   lanes: 4 },
  { id: 2,  name: "Pari Chowk",              lat: 28.4651, lng: 77.4856, zone: "Gamma",   lanes: 6 },
  { id: 3,  name: "Knowledge Park Crossing", lat: 28.4755, lng: 77.4962, zone: "Delta",   lanes: 4 },
  { id: 4,  name: "Sector 18 Signal",        lat: 28.4595, lng: 77.5133, zone: "Beta",    lanes: 4 },
  { id: 5,  name: "Surajpur Chowk",          lat: 28.4496, lng: 77.5040, zone: "Epsilon", lanes: 5 },
  { id: 6,  name: "Omaxe Crossing",          lat: 28.4820, lng: 77.5200, zone: "Zeta",    lanes: 3 },
  { id: 7,  name: "Tech Zone Signal",        lat: 28.4680, lng: 77.4780, zone: "Theta",   lanes: 4 },
  { id: 8,  name: "Expo Mart Junction",      lat: 28.4890, lng: 77.5100, zone: "Iota",    lanes: 6 },
];

export const ZONES = ["All", "Alpha", "Beta", "Gamma", "Delta", "Epsilon", "Zeta", "Theta", "Iota"];

export const TRAFFIC_LEVELS = {
  FREE:     { label: "Free Flow",   color: "#22c55e", bg: "rgba(34,197,94,0.15)",   range: [0,  30]  },
  MODERATE: { label: "Moderate",    color: "#f5a623", bg: "rgba(245,166,35,0.15)",  range: [31, 60]  },
  HEAVY:    { label: "Heavy",       color: "#ef4444", bg: "rgba(239,68,68,0.15)",   range: [61, 85]  },
  JAMMED:   { label: "Jammed",      color: "#f43f5e", bg: "rgba(244,63,94,0.15)",   range: [86, 100] },
};

export const INCIDENT_TYPES = [
  { id: "accident",     label: "Accident",         icon: "🚨", color: "#ef4444" },
  { id: "breakdown",    label: "Vehicle Breakdown", icon: "🚗", color: "#f5a623" },
  { id: "roadwork",     label: "Road Work",         icon: "🚧", color: "#f59e0b" },
  { id: "flooding",     label: "Flooding",          icon: "🌊", color: "#3b82f6" },
  { id: "protest",      label: "Protest/Event",     icon: "📢", color: "#a855f7" },
  { id: "signal_fault", label: "Signal Fault",      icon: "🚦", color: "#ef4444" },
];

export const VEHICLE_TYPES = [
  { type: "Car",        color: "#00d9ff", icon: "🚗" },
  { type: "Truck",      color: "#f5a623", icon: "🚚" },
  { type: "Bike",       color: "#22c55e", icon: "🏍️" },
  { type: "Bus",        color: "#a855f7", icon: "🚌" },
  { type: "Auto",       color: "#f43f5e", icon: "🛺" },
];

// Generate realistic hourly traffic data
export function generateHourlyData() {
  const hours = Array.from({ length: 24 }, (_, i) => {
    const isPeakMorning  = i >= 8  && i <= 10;
    const isPeakEvening  = i >= 17 && i <= 20;
    const isNight        = i >= 23 || i <= 5;
    let base = isNight ? 10 : isPeakMorning || isPeakEvening ? 85 : 45;
    const noise = Math.floor(Math.random() * 15) - 7;
    return {
      hour:     `${i.toString().padStart(2,"0")}:00`,
      vehicles: Math.max(5, Math.min(100, base + noise)),
      speed:    Math.max(10, Math.min(80, isNight ? 65 : isPeakMorning || isPeakEvening ? 20 : 45 + noise)),
      density:  Math.max(5, Math.min(100, base + noise + 5)),
    };
  });
  return hours;
}

// Generate weekly data
export function generateWeeklyData() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return days.map(day => ({
    day,
    incidents:  Math.floor(Math.random() * 12) + 1,
    vehicles:   Math.floor(Math.random() * 5000) + 8000,
    avgSpeed:   Math.floor(Math.random() * 20) + 30,
    congestion: Math.floor(Math.random() * 40) + 30,
  }));
}

// Generate random incident
export function generateIncident(intersections) {
  const types      = INCIDENT_TYPES;
  const type       = types[Math.floor(Math.random() * types.length)];
  const location   = intersections[Math.floor(Math.random() * intersections.length)];
  const severities = ["Low", "Medium", "High", "Critical"];
  return {
    id:       Date.now() + Math.random(),
    type:     type.id,
    label:    type.label,
    icon:     type.icon,
    color:    type.color,
    location: location.name,
    lat:      location.lat + (Math.random() - 0.5) * 0.01,
    lng:      location.lng + (Math.random() - 0.5) * 0.01,
    severity: severities[Math.floor(Math.random() * severities.length)],
    time:     new Date().toLocaleTimeString(),
    status:   "Active",
    duration: Math.floor(Math.random() * 45) + 5,
    responders: Math.floor(Math.random() * 3) + 1,
  };
}

// Generate vehicle counts per intersection
export function generateVehicleCounts() {
  return INTERSECTIONS.map(int => ({
    ...int,
    counts: VEHICLE_TYPES.map(v => ({
      ...v,
      count: Math.floor(Math.random() * 200) + 20,
    })),
    total:      0,
    congestion: Math.floor(Math.random() * 100),
    avgSpeed:   Math.floor(Math.random() * 60) + 10,
    greenTime:  Math.floor(Math.random() * 60) + 20,
  })).map(int => ({ ...int, total: int.counts.reduce((a,b) => a + b.count, 0) }));
}

export function getTrafficLevel(congestion) {
  if (congestion <= 30) return TRAFFIC_LEVELS.FREE;
  if (congestion <= 60) return TRAFFIC_LEVELS.MODERATE;
  if (congestion <= 85) return TRAFFIC_LEVELS.HEAVY;
  return TRAFFIC_LEVELS.JAMMED;
}
