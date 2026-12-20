import { LayoutDashboard, ListFilter, Map } from 'lucide-react';
import type { Dashboard } from '../useDashboard';

export function Dispatch({
  viewOrderTracker,
  handleAssignAgent,
  handleTriggerAutoAssign,
  handleStatusOverride,
  zones,
  orders,
  agents,
  adminSelectedAgent,
  setAdminSelectedAgent,
  adminStatusOverride,
  setAdminStatusOverride,
  dispatchFilterStatus,
  setDispatchFilterStatus,
  dispatchFilterZone,
  setDispatchFilterZone,
}: Dashboard['dispatch']) {
  return (
    <div className="space-y-4">
      {/* Header with Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <LayoutDashboard className="text-indigo-400" size={20} />
          <h3 className="font-bold text-lg text-slate-100">Live Dispatch Control Board</h3>
        </div>

        {/* Filter selectors */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 bg-slate-950 p-1.5 rounded-xl border border-slate-900 text-xs">
            <ListFilter size={12} className="text-slate-400" />
            <select
              value={dispatchFilterStatus}
              onChange={(e) => setDispatchFilterStatus(e.target.value)}
              className="bg-transparent text-slate-350 focus:outline-none cursor-pointer"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="PICKED_UP">Picked Up</option>
              <option value="IN_TRANSIT">In Transit</option>
              <option value="OUT_FOR_DELIVERY">Out For Delivery</option>
              <option value="DELIVERED">Delivered</option>
              <option value="FAILED">Failed</option>
            </select>
          </div>

          <div className="flex items-center gap-1 bg-slate-950 p-1.5 rounded-xl border border-slate-900 text-xs">
            <Map size={12} className="text-slate-400" />
            <select
              value={dispatchFilterZone}
              onChange={(e) => setDispatchFilterZone(e.target.value)}
              className="bg-transparent text-slate-350 focus:outline-none cursor-pointer"
            >
              <option value="">All Zones</option>
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card rounded-2xl overflow-hidden border border-slate-850">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans border-collapse">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-850 text-slate-400 font-mono uppercase tracking-wider">
                <th className="p-4">Tracking ID</th>
                <th className="p-4">Route Info</th>
                <th className="p-4">Price</th>
                <th className="p-4">Status</th>
                <th className="p-4">Assigned Agent</th>
                <th className="p-4">Actions / Override</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850">
              {orders
                .filter((o) => {
                  if (dispatchFilterStatus && o.status !== dispatchFilterStatus) return false;
                  if (
                    dispatchFilterZone &&
                    o.pickupZoneId !== dispatchFilterZone &&
                    o.dropZoneId !== dispatchFilterZone
                  )
                    return false;
                  return true;
                })
                .map((order) => {
                  const statusColors: Record<string, string> = {
                    PENDING: 'text-amber-400 bg-amber-955',
                    ASSIGNED: 'text-indigo-400 bg-indigo-955',
                    PICKED_UP: 'text-purple-400 bg-purple-955',
                    IN_TRANSIT: 'text-blue-400 bg-blue-955',
                    OUT_FOR_DELIVERY: 'text-cyan-400 bg-cyan-955',
                    DELIVERED: 'text-emerald-400 bg-emerald-955',
                    FAILED: 'text-rose-400 bg-rose-955',
                  };

                  return (
                    <tr key={order.id} className="hover:bg-slate-900/60 transition-colors">
                      {/* Tracking ID */}
                      <td className="p-4">
                        <button
                          onClick={() => viewOrderTracker(order.id)}
                          className="font-mono font-bold text-indigo-400 hover:underline text-left block"
                        >
                          {order.trackingNumber}
                        </button>
                        <span className="text-[10px] text-slate-500">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </span>
                      </td>

                      {/* Route details */}
                      <td className="p-4">
                        <p className="font-semibold text-slate-200">
                          {order.pickupZone?.name} ➔ {order.dropZone?.name}
                        </p>
                        <p
                          className="text-[10px] text-slate-400 max-w-[200px] truncate"
                          title={order.dropAddress}
                        >
                          To: {order.dropAddress}
                        </p>
                      </td>

                      {/* Pricing */}
                      <td className="p-4 font-mono">
                        <p className="text-slate-200 font-semibold">₹{order.totalCharge.toFixed(2)}</p>
                        <span className="text-[9px] text-indigo-400">
                          {order.paymentType} • {order.orderType}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="p-4">
                        <span
                          className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase border border-slate-800 ${statusColors[order.status]}`}
                        >
                          {order.status}
                        </span>
                      </td>

                      {/* Assigned Courier */}
                      <td className="p-4">
                        {order.agent ? (
                          <span className="text-slate-300 font-semibold">{order.agent.name}</span>
                        ) : (
                          <span className="text-slate-500 italic">Unassigned</span>
                        )}
                      </td>

                      {/* Action controls */}
                      <td className="p-4 space-y-2">
                        {/* Agent assignment line */}
                        <div className="flex items-center gap-1.5">
                          <select
                            value={adminSelectedAgent[order.id] || ''}
                            onChange={(e) =>
                              setAdminSelectedAgent((prev) => ({ ...prev, [order.id]: e.target.value }))
                            }
                            className="p-1 rounded bg-slate-950 border border-slate-800 text-[11px] focus:outline-none"
                          >
                            <option value="">-- Assign Courier --</option>
                            {agents
                              .filter((a) => a.agentStatus === 'AVAILABLE')
                              .map((a) => (
                                <option key={a.id} value={a.id}>
                                  {a.name} ({a.currentZone?.name || 'Global'})
                                </option>
                              ))}
                          </select>
                          <button
                            onClick={() => handleAssignAgent(order.id)}
                            className="bg-indigo-650 hover:bg-indigo-600 text-white px-2 py-1 rounded font-bold text-[10px]"
                          >
                            Assign
                          </button>

                          {order.status === 'PENDING' && (
                            <button
                              onClick={() => handleTriggerAutoAssign(order.id)}
                              className="bg-indigo-950 hover:bg-indigo-900 border border-indigo-700/30 text-indigo-300 px-2 py-1 rounded font-bold text-[10px]"
                              title="Run agent scoring auto-assignment"
                            >
                              Auto-Assign
                            </button>
                          )}
                        </div>

                        {/* Status Override line */}
                        <div className="flex items-center gap-1.5">
                          <select
                            value={adminStatusOverride[order.id] || ''}
                            onChange={(e) =>
                              setAdminStatusOverride((prev) => ({ ...prev, [order.id]: e.target.value }))
                            }
                            className="p-1 rounded bg-slate-950 border border-slate-800 text-[11px] focus:outline-none"
                          >
                            <option value="">-- Force Status --</option>
                            <option value="PENDING">Pending</option>
                            <option value="ASSIGNED">Assigned</option>
                            <option value="PICKED_UP">Picked Up</option>
                            <option value="IN_TRANSIT">In Transit</option>
                            <option value="OUT_FOR_DELIVERY">Out For Delivery</option>
                            <option value="DELIVERED">Delivered</option>
                            <option value="FAILED">Failed</option>
                          </select>
                          <button
                            onClick={() => handleStatusOverride(order.id)}
                            className="bg-pink-700 hover:bg-pink-600 text-white px-2 py-1 rounded font-bold text-[10px]"
                          >
                            Override
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
