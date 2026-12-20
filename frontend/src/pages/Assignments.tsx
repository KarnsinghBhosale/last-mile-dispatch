import { MapPin } from 'lucide-react';
import { InteractiveMap } from '../components/InteractiveMap';
import { StatusForm } from '../components/StatusForm';
import type { Dashboard } from '../useDashboard';

export function Assignments({
  handleAgentStatusUpdate,
  toggleAgentAvailability,
  user,
  orders,
}: Dashboard['assignments']) {
  if (!user) return null;
  return (
    <div className="space-y-6">
      {/* Profile/Status bar */}
      <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
        <div>
          <h3 className="font-bold text-lg text-slate-100">Agent Shift Desk</h3>
          <p className="text-xs text-slate-400">Manage orders assigned to you</p>
        </div>

        {/* Agent availability slider */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Shift status:</span>
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => toggleAgentAvailability('AVAILABLE')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${user.agentStatus === 'AVAILABLE' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Available
            </button>
            <button
              onClick={() => toggleAgentAvailability('OFFLINE')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${user.agentStatus === 'OFFLINE' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Offline
            </button>
          </div>
        </div>
      </div>

      {/* Tasks List */}
      <div className="space-y-4">
        <h4 className="font-bold text-sm tracking-wider uppercase font-mono text-slate-400">
          Active Delivery Tasks
        </h4>

        {orders.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center text-slate-500 text-sm">
            No active delivery orders assigned to you at the moment.
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const nextStates: Record<string, string[]> = {
                ASSIGNED: ['PICKED_UP', 'FAILED'],
                PICKED_UP: ['IN_TRANSIT', 'FAILED'],
                IN_TRANSIT: ['OUT_FOR_DELIVERY', 'FAILED'],
                OUT_FOR_DELIVERY: ['DELIVERED', 'FAILED'],
                FAILED: [],
                DELIVERED: [],
              };

              const allowed = nextStates[order.status] || [];

              return (
                <div
                  key={order.id}
                  className="glass-card rounded-xl p-5 border border-slate-850 grid grid-cols-1 lg:grid-cols-3 gap-6 items-start"
                >
                  {/* Col 1: Order details */}
                  <div className="space-y-3">
                    <div>
                      <span className="text-[10px] font-mono text-indigo-400 font-bold bg-indigo-950/45 px-2 py-0.5 rounded-md">
                        {order.trackingNumber}
                      </span>
                      <h4 className="font-bold text-slate-200 mt-2">To: {order.customer.name}</h4>
                    </div>

                    <div className="text-xs text-slate-400 space-y-1.5 font-mono">
                      <p className="flex items-start gap-1">
                        <MapPin size={12} className="text-indigo-400 mt-0.5 shrink-0" />{' '}
                        <span>
                          <strong>Pickup:</strong> {order.pickupAddress}
                        </span>
                      </p>
                      <p className="flex items-start gap-1">
                        <MapPin size={12} className="text-pink-400 mt-0.5 shrink-0" />{' '}
                        <span>
                          <strong>Drop:</strong> {order.dropAddress}
                        </span>
                      </p>
                      <p>
                        <strong>Payment Mode:</strong> {order.paymentType}{' '}
                        {order.paymentType === 'COD' ? `(Collect ₹${order.totalCharge})` : ''}
                      </p>
                    </div>
                  </div>

                  {/* Col 2: GPS simulator / SVG map preview */}
                  <div className="h-[180px] bg-slate-950/40 rounded-xl border border-slate-900 overflow-hidden flex justify-center items-center">
                    <InteractiveMap
                      pickupZoneId={order.pickupZone.name}
                      dropZoneId={order.dropZone.name}
                      orderStatus={order.status}
                    />
                  </div>

                  {/* Col 3: Status controls */}
                  <div className="space-y-4 bg-slate-950/50 p-4 rounded-xl border border-slate-900">
                    <div>
                      <span className="text-[10px] text-slate-500 block">CURRENT STATUS</span>
                      <span className="text-xs font-bold text-indigo-400 uppercase tracking-wide">
                        {order.status}
                      </span>
                    </div>

                    {allowed.length > 0 ? (
                      <StatusForm orderId={order.id} allowed={allowed} update={handleAgentStatusUpdate} />
                    ) : (
                      <div className="p-3 bg-slate-900 border border-slate-850 rounded-lg text-[10px] text-slate-400 leading-normal">
                        🎉 This delivery is completed or cancelled. No further actions required.
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
