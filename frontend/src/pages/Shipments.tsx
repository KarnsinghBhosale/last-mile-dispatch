import { Package, PlusCircle } from 'lucide-react';
import type { Dashboard } from '../useDashboard';

export function Shipments({ viewOrderTracker, setActiveTab, orders }: Dashboard['shipments']) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Package className="text-indigo-400" size={20} />
          <h3 className="font-bold text-lg text-slate-100">My Shipments</h3>
        </div>
        <button
          onClick={() => setActiveTab('calc')}
          className="bg-indigo-650/20 text-indigo-400 hover:bg-indigo-600 hover:text-white px-3.5 py-1.5 rounded-xl text-xs border border-indigo-500/20 font-bold transition-all flex items-center gap-1"
        >
          <PlusCircle size={14} />
          <span>Create New Order</span>
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="glass-card rounded-2xl p-8 text-center text-slate-500 text-sm">
          You haven't placed any shipments yet. Get started by calculating a rate!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {orders.map((order) => {
            const statusColors: Record<string, string> = {
              PENDING: 'bg-amber-950 text-amber-400 border-amber-900/40',
              ASSIGNED: 'bg-indigo-950 text-indigo-400 border-indigo-900/40',
              PICKED_UP: 'bg-purple-950 text-purple-400 border-purple-900/40',
              IN_TRANSIT: 'bg-blue-950 text-blue-400 border-blue-900/40',
              OUT_FOR_DELIVERY: 'bg-cyan-950 text-cyan-400 border-cyan-900/40',
              DELIVERED: 'bg-emerald-950 text-emerald-400 border-emerald-900/40',
              FAILED: 'bg-rose-950 text-rose-400 border-rose-900/40',
            };

            return (
              <div
                key={order.id}
                className="glass-card rounded-xl p-5 border border-slate-850 hover:border-slate-700 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-mono text-indigo-400 font-bold block">
                      {order.trackingNumber}
                    </span>
                    <h4 className="font-bold text-slate-200 mt-0.5">
                      {order.pickupZone?.name} ➔ {order.dropZone?.name}
                    </h4>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded border ${statusColors[order.status]}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="text-xs text-slate-400 space-y-1 font-mono">
                  <p className="truncate">
                    <span className="text-slate-500">To:</span> {order.dropAddress}
                  </p>
                  <p>
                    <span className="text-slate-500">Charge:</span> ₹{order.totalCharge.toFixed(2)} (
                    {order.paymentType})
                  </p>
                  <p>
                    <span className="text-slate-500">Date:</span>{' '}
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <button
                  onClick={() => viewOrderTracker(order.id)}
                  className="w-full bg-slate-900 hover:bg-indigo-950 hover:text-indigo-300 text-slate-350 py-2.5 rounded-xl text-xs font-semibold transition-all border border-slate-800 hover:border-indigo-900"
                >
                  View Live Tracking & Details
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
