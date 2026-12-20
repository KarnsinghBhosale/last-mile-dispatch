import { PlusCircle } from 'lucide-react';
import type { Dashboard } from '../useDashboard';

export function Zones({
  handleCreateZone,
  handleDeleteZone,
  zones,
  newZoneName,
  setNewZoneName,
  newZonePincodes,
  setNewZonePincodes,
  zoneError,
  zoneSuccess,
}: Dashboard['zones']) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Add Zone form */}
      <div className="glass-card rounded-2xl p-5 space-y-4 h-fit">
        <div className="border-b border-slate-800 pb-3 flex items-center gap-2">
          <PlusCircle className="text-indigo-400" size={18} />
          <h4 className="font-bold text-slate-200">Register New Zone</h4>
        </div>

        <form onSubmit={handleCreateZone} className="space-y-4">
          {zoneError && <p className="text-xs font-mono text-rose-400">{zoneError}</p>}
          {zoneSuccess && <p className="text-xs font-mono text-indigo-400">{zoneSuccess}</p>}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400">Zone Label Name</label>
            <input
              type="text"
              required
              value={newZoneName}
              onChange={(e) => setNewZoneName(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-800 bg-slate-950 text-slate-200 text-sm focus:outline-none"
              placeholder="e.g. Central Zone"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400">Pincodes Array (comma separated)</label>
            <textarea
              required
              value={newZonePincodes}
              onChange={(e) => setNewZonePincodes(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-800 bg-slate-950 text-slate-200 text-sm focus:outline-none"
              placeholder="e.g. 400001, 400002, 400003"
              rows={3}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-xs transition-colors shadow-md"
          >
            Register Logistics Zone
          </button>
        </form>
      </div>

      {/* Zones list table */}
      <div className="lg:col-span-2 glass-card rounded-2xl p-5 space-y-4">
        <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
          <h4 className="font-bold text-slate-200">Active Operational Zones</h4>
          <span className="text-[10px] text-slate-500 font-mono">Zones Count: {zones.length}</span>
        </div>

        <div className="space-y-3">
          {zones.map((z) => (
            <div
              key={z.id}
              className="p-4 bg-slate-950/70 border border-slate-850 rounded-xl flex items-start justify-between gap-4"
            >
              <div>
                <h5 className="font-bold text-slate-200 text-sm">{z.name}</h5>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {z.pincodes.map((pin: string) => (
                    <span
                      key={pin}
                      className="text-[9px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400"
                    >
                      {pin}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => handleDeleteZone(z.id)}
                className="text-rose-400 hover:text-rose-350 text-[10px] font-bold border border-rose-900/40 hover:bg-rose-950/20 px-2.5 py-1 rounded"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
