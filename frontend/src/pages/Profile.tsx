import type { Dashboard } from '../useDashboard';

export function Profile({ user, zones }: Dashboard['profile']) {
  if (!user) return null;
  return (
    <div className="glass-card rounded-2xl p-6 space-y-6">
      <div className="border-b border-slate-800 pb-3">
        <h3 className="font-bold text-lg text-slate-100">Shift Configuration</h3>
        <p className="text-xs text-slate-400">Configure your active logistics credentials</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <span className="text-xs text-slate-500 block">Agent Name</span>
            <span className="font-semibold text-slate-200 text-sm">{user.name}</span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Registered Email</span>
            <span className="font-semibold text-slate-200 text-sm">{user.email}</span>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Assigned Delivery Hub</span>
            <span className="font-semibold text-indigo-400 text-sm">
              {zones.find((z) => z.id === user.currentZoneId)?.name ||
                'Not assigned to a hub (Global dispatch)'}
            </span>
          </div>
        </div>

        <div className="space-y-4 p-4 bg-slate-950/60 border border-slate-900 rounded-xl text-xs font-mono">
          <h5 className="font-bold uppercase tracking-wider text-slate-500">Live GPS Coordinates</h5>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-[10px] text-slate-500 block">Latitude</span>
              <span className="text-slate-200 font-semibold">{user.latitude || 19.076}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 block">Longitude</span>
              <span className="text-slate-200 font-semibold">{user.longitude || 72.877}</span>
            </div>
          </div>
          <p className="text-[10px] text-slate-500 leading-normal pt-2 border-t border-slate-900">
            💡 Simulated coordinates are automatically mapped into the admin E2E logistics map.
          </p>
        </div>
      </div>
    </div>
  );
}
