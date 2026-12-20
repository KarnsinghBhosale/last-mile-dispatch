import { MapPin, Navigation } from 'lucide-react';

interface ZoneCoords {
  id: string;
  name: string;
  x: number;
  y: number;
  color: string;
}

interface InteractiveMapProps {
  pickupZoneId?: string;
  dropZoneId?: string;
  agentLocation?: { latitude: number; longitude: number } | null;
  agentName?: string;
  orderStatus?: string;
}

const ZONES: Record<string, ZoneCoords> = {
  // We match these by name during display if IDs differ
  'North Zone': { id: 'north', name: 'North Zone', x: 160, y: 80, color: '#f59e0b' },  // Yellow/Orange
  'South Zone': { id: 'south', name: 'South Zone', x: 180, y: 320, color: '#10b981' }, // Green
  'West Zone': { id: 'west', name: 'West Zone', x: 80, y: 220, color: '#6366f1' },   // Indigo
  'East Zone': { id: 'east', name: 'East Zone', x: 300, y: 190, color: '#ec4899' },   // Pink
};

export function InteractiveMap({
  pickupZoneId,
  dropZoneId,
  agentLocation,
  orderStatus
}: InteractiveMapProps) {
  
  // Find pickup and drop coordinates
  const zonesArray = Object.values(ZONES);
  // Support matching either by exact ID or name substring
  const getZoneCoords = (zoneIdOrName?: string) => {
    if (!zoneIdOrName) return null;
    const found = zonesArray.find(z => z.id === zoneIdOrName || z.name === zoneIdOrName);
    return found || null;
  };

  const pickupCoords = getZoneCoords(pickupZoneId);
  const dropCoords = getZoneCoords(dropZoneId);

  // Determine agent position
  // If agent coordinates are provided, map them into SVG bounds.
  // India lat range: ~8 to ~37 (Delta 29). Lng range: ~68 to ~97 (Delta 29).
  // SVG size: Width 400, Height 400.
  const getAgentSVGCoords = () => {
    if (agentLocation && agentLocation.latitude && agentLocation.longitude) {
      const lat = agentLocation.latitude;
      const lng = agentLocation.longitude;
      
      // Basic bounding box projection for India
      const minLat = 8;
      const maxLat = 36;
      const minLng = 68;
      const maxLng = 96;

      const x = ((lng - minLng) / (maxLng - minLng)) * 360 + 20;
      // Invert Y axis because SVG starts from top
      const y = 400 - (((lat - minLat) / (maxLat - minLat)) * 360 + 20);
      return { x: Math.max(20, Math.min(380, x)), y: Math.max(20, Math.min(380, y)) };
    }

    // Default: Place at pickup coordinates if no lat/lng, or center
    if (pickupCoords) {
      return { x: pickupCoords.x - 15, y: pickupCoords.y - 15 };
    }
    return { x: 200, y: 200 };
  };

  const agentCoords = getAgentSVGCoords();

  // Animation percentages along route based on status
  const getProgressAlongRoute = () => {
    switch (orderStatus) {
      case 'PENDING': return 0.0;
      case 'ASSIGNED': return 0.1;
      case 'PICKED_UP': return 0.3;
      case 'IN_TRANSIT': return 0.6;
      case 'OUT_FOR_DELIVERY': return 0.85;
      case 'DELIVERED': return 1.0;
      default: return 0.0;
    }
  };

  const progress = getProgressAlongRoute();
  
  // Calculate package coordinate along the line connecting pickup & drop
  const getPackageCoords = () => {
    if (!pickupCoords || !dropCoords) return null;
    const x = pickupCoords.x + (dropCoords.x - pickupCoords.x) * progress;
    const y = pickupCoords.y + (dropCoords.y - pickupCoords.y) * progress;
    return { x, y };
  };

  const packageCoords = getPackageCoords();

  return (
    <div className="glass-card rounded-2xl p-5 w-full flex flex-col space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Navigation className="text-indigo-400 animate-pulse" size={20} />
          <h4 className="font-bold text-slate-200">Interactive Dispatch Map</h4>
        </div>
        <div className="text-xs text-slate-400 font-mono">
          {orderStatus ? `Status: ${orderStatus}` : 'Zone Network Overview'}
        </div>
      </div>

      {/* SVG Canvas Map */}
      <div className="relative bg-slate-950/70 rounded-xl overflow-hidden border border-slate-800 flex justify-center items-center h-[350px]">
        
        {/* Background futuristic tech grid */}
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-35" />

        <svg width="100%" height="100%" viewBox="0 0 400 400" className="max-w-[350px] relative z-10">
          
          {/* Static Route connections between all hubs */}
          <line x1="160" y1="80" x2="80" y2="220" stroke="rgba(255,255,255,0.04)" strokeDasharray="5,5" strokeWidth="2" />
          <line x1="160" y1="80" x2="300" y2="190" stroke="rgba(255,255,255,0.04)" strokeDasharray="5,5" strokeWidth="2" />
          <line x1="80" y1="220" x2="180" y2="320" stroke="rgba(255,255,255,0.04)" strokeDasharray="5,5" strokeWidth="2" />
          <line x1="300" y1="190" x2="180" y2="320" stroke="rgba(255,255,255,0.04)" strokeDasharray="5,5" strokeWidth="2" />
          <line x1="80" y1="220" x2="300" y2="190" stroke="rgba(255,255,255,0.04)" strokeDasharray="5,5" strokeWidth="2" />

          {/* Active Order Route line */}
          {pickupCoords && dropCoords && (
            <>
              {/* Highlight line path */}
              <line
                x1={pickupCoords.x}
                y1={pickupCoords.y}
                x2={dropCoords.x}
                y2={dropCoords.y}
                stroke="url(#routeGradient)"
                strokeWidth="3.5"
                strokeDasharray="6,4"
                className="animate-[dash_30s_linear_infinite]"
              />
            </>
          )}

          {/* Render Hub Zones */}
          {zonesArray.map((zone) => {
            const isPickup = pickupCoords?.name === zone.name;
            const isDrop = dropCoords?.name === zone.name;
            
            return (
              <g key={zone.name}>
                {/* Outer Glow Ring for active hubs */}
                {(isPickup || isDrop) && (
                  <circle
                    cx={zone.x}
                    cy={zone.y}
                    r="18"
                    fill="none"
                    stroke={isPickup ? '#6366f1' : '#ec4899'}
                    strokeWidth="1.5"
                    className="animate-ping opacity-45"
                  />
                )}

                {/* Main Hub Node */}
                <circle
                  cx={zone.x}
                  cy={zone.y}
                  r="9"
                  fill={zone.color}
                  className="cursor-pointer hover:r-12 transition-all duration-300"
                />

                {/* Hub Label */}
                <text
                  x={zone.x}
                  y={zone.y - 14}
                  fill="#94a3b8"
                  fontSize="10"
                  fontWeight="bold"
                  textAnchor="middle"
                  fontFamily="sans-serif"
                >
                  {zone.name.split(' ')[0]}
                </text>
              </g>
            );
          })}

          {/* Package Tracker Animating on Active Route */}
          {packageCoords && orderStatus && orderStatus !== 'DELIVERED' && (
            <g>
              <circle
                cx={packageCoords.x}
                cy={packageCoords.y}
                r="7"
                fill="#ffffff"
                stroke="#6366f1"
                strokeWidth="2"
                className="animate-pulse"
              />
              <path
                d={`M ${packageCoords.x - 3} ${packageCoords.y - 3} L ${packageCoords.x + 3} ${packageCoords.y + 3}`}
                stroke="#6366f1"
                strokeWidth="1.5"
              />
            </g>
          )}

          {/* Assigned Agent Pin */}
          {orderStatus && orderStatus !== 'PENDING' && orderStatus !== 'DELIVERED' && (
            <g transform={`translate(${agentCoords.x - 10}, ${agentCoords.y - 10})`}>
              <circle cx="10" cy="10" r="10" fill="#6366f1" className="agent-dot-active opacity-35" />
              <g className="text-white fill-white">
                <circle cx="10" cy="10" r="6" fill="#4f46e5" />
                <path d="M10 7 L12 11 L8 11 Z" fill="white" transform="rotate(45 10 10)" />
              </g>
            </g>
          )}

          {/* Gradients and Definitions */}
          <defs>
            <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
          </defs>
        </svg>

        {/* Route Details Overlay Cards */}
        {pickupCoords && dropCoords && (
          <div className="absolute bottom-2 inset-x-2 bg-slate-900/95 border border-slate-800 rounded-lg p-2.5 flex items-center justify-between z-20 text-[11px] font-sans">
            <div className="flex items-center gap-1">
              <MapPin size={12} className="text-indigo-400" />
              <span className="text-slate-400">Pickup:</span>
              <span className="font-semibold text-slate-200">{pickupCoords.name}</span>
            </div>
            <div className="text-slate-600">➔</div>
            <div className="flex items-center gap-1">
              <MapPin size={12} className="text-pink-400" />
              <span className="text-slate-400">Drop:</span>
              <span className="font-semibold text-slate-200">{dropCoords.name}</span>
            </div>
          </div>
        )}
      </div>

      {/* Map Legend */}
      <div className="grid grid-cols-3 gap-2 text-[10px] text-slate-400 border-t border-slate-900 pt-3">
        <div className="flex items-center gap-1.5 justify-center">
          <span className="h-2 w-2 rounded-full bg-indigo-500" />
          <span>Active Zones</span>
        </div>
        <div className="flex items-center gap-1.5 justify-center">
          <span className="h-2 w-2 rounded-full bg-white border border-indigo-500" />
          <span>Package Transit</span>
        </div>
        <div className="flex items-center gap-1.5 justify-center">
          <span className="h-2 w-2 rounded-full bg-indigo-600 animate-pulse" />
          <span>Simulated agent</span>
        </div>
      </div>
    </div>
  );
}
