import type { Dashboard } from '../useDashboard';

export function Agents({ agents }: Dashboard['agents']) {
  return (
    <div className="space-y-4">
      <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
        <h3 className="font-bold text-lg text-slate-100">Registered Courier Fleets</h3>
        <span className="text-[10px] text-slate-500 font-mono">Total Agents: {agents.length}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {agents.map((agent) => (
          <div
            key={agent.id}
            className="glass-card rounded-xl p-4 border border-slate-850 flex items-start gap-4 hover:border-slate-700 transition-all"
          >
            {/* Status circle */}
            <div className="mt-1">
              <span
                className={`inline-block h-3.5 w-3.5 rounded-full border-2 border-slate-900 ${agent.agentStatus === 'AVAILABLE' ? 'bg-emerald-400 agent-dot-active' : agent.agentStatus === 'BUSY' ? 'bg-indigo-500' : 'bg-slate-655'}`}
              />
            </div>

            <div className="space-y-2 flex-1">
              <div>
                <h4 className="font-bold text-slate-200 text-sm leading-snug">{agent.name}</h4>
                <span className="text-[10px] text-slate-500 font-mono">{agent.email}</span>
              </div>

              <div className="text-[11px] text-slate-400 space-y-1 font-mono">
                <p>
                  <strong>Hub Zone:</strong>{' '}
                  <span className="text-indigo-400">{agent.currentZone?.name || 'Global'}</span>
                </p>
                <p>
                  <strong>Availability:</strong>{' '}
                  <span className="uppercase text-slate-300">{agent.agentStatus || 'OFFLINE'}</span>
                </p>
                <p>
                  <strong>GPS Latitude:</strong> {agent.latitude?.toFixed(4) || 'None'}
                </p>
                <p>
                  <strong>GPS Longitude:</strong> {agent.longitude?.toFixed(4) || 'None'}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
