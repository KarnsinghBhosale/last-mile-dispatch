import { Calendar } from 'lucide-react';
import { InteractiveMap } from '../components/InteractiveMap';
import type { Dashboard } from '../useDashboard';

export function Tracking({
  handleReschedule,
  trackingOrder,
  rescheduleDate,
  setRescheduleDate,
  rescheduleSuccess,
}: Dashboard['tracking']) {
  if (!trackingOrder) return null;
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Column: Core tracking status & map */}
      <div className="lg:col-span-2 space-y-6">
        {/* Status card */}
        <div className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono text-indigo-400">{trackingOrder.trackingNumber}</span>
            <h3 className="text-xl font-bold text-slate-100 mt-1">Shipment Status</h3>
            <p className="text-xs text-slate-400 mt-1">
              Placed: {new Date(trackingOrder.createdAt).toLocaleString()}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-900/40">
              {trackingOrder.status.replace(/_/g, ' ')}
            </span>
            {trackingOrder.agent && (
              <p className="text-xs text-slate-400 mt-2">
                Assigned Courier:{' '}
                <span className="font-semibold text-slate-200">{trackingOrder.agent.name}</span>
              </p>
            )}
          </div>
        </div>

        {/* Map integration */}
        <InteractiveMap
          pickupZoneId={trackingOrder.pickupZone.name}
          dropZoneId={trackingOrder.dropZone.name}
          agentLocation={
            trackingOrder.agent?.latitude != null && trackingOrder.agent.longitude != null
              ? { latitude: trackingOrder.agent.latitude, longitude: trackingOrder.agent.longitude }
              : null
          }
          agentName={trackingOrder.agent?.name}
          orderStatus={trackingOrder.status}
        />

        {/* Reschedule Card if FAILED */}
        {trackingOrder.status === 'FAILED' && (
          <div className="bg-rose-950/40 border border-rose-900/30 rounded-2xl p-6 space-y-4">
            <div className="flex items-start gap-3">
              <Calendar className="text-rose-400 mt-1 shrink-0" size={24} />
              <div>
                <h4 className="font-bold text-slate-200">Delivery Rescheduling Required</h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Delivery attempt failed. <strong>Reason:</strong>{' '}
                  {trackingOrder.failedReason || 'Unspecified'}
                </p>
              </div>
            </div>

            <form onSubmit={handleReschedule} className="flex flex-col sm:flex-row items-end gap-3 pt-2">
              <div className="flex-1 space-y-1.5 w-full">
                <label className="text-[10px] uppercase font-bold text-slate-400">
                  Select New Delivery Date & Time
                </label>
                <input
                  type="datetime-local"
                  required
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 text-xs focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs w-full sm:w-auto shadow-md transition-colors"
              >
                Reschedule Dispatch
              </button>
            </form>
            {rescheduleSuccess && (
              <p className="text-xs font-mono text-indigo-400 mt-2">{rescheduleSuccess}</p>
            )}
          </div>
        )}
      </div>

      {/* Right Column: Immutable status logs timeline */}
      <div className="space-y-6">
        {/* Timeline Card */}
        <div className="glass-card rounded-2xl p-5 flex flex-col h-full">
          <div className="border-b border-slate-800 pb-3 mb-4 flex justify-between items-center">
            <h4 className="font-bold text-slate-200">Tracking History</h4>
            <span className="text-[10px] text-indigo-400 font-mono">Status Timeline</span>
          </div>

          <div className="flex-1 space-y-6 relative border-l border-slate-800 ml-3 pl-5 py-2">
            {trackingOrder.trackingHistory?.map((log, idx) => {
              const isLatest = idx === 0;
              return (
                <div key={log.id} className="relative">
                  {/* Circular Marker on Line */}
                  <div
                    className={`absolute -left-[27px] top-1 h-3.5 w-3.5 rounded-full border-2 border-slate-900 flex items-center justify-center ${isLatest ? 'bg-indigo-500 ring-4 ring-indigo-950' : 'bg-slate-700'}`}
                  />

                  <div className="space-y-1">
                    <div className="flex justify-between items-baseline">
                      <span
                        className={`text-xs font-bold ${isLatest ? 'text-indigo-400' : 'text-slate-300'}`}
                      >
                        {log.status.replace(/_/g, ' ')}
                      </span>
                      <span className="text-[9px] text-slate-500 font-mono">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal">{log.notes}</p>
                    <div className="flex items-center gap-1.5 text-[9px] text-slate-500 font-mono">
                      <span>Actor:</span>
                      <span className="bg-slate-950 px-1.5 py-0.5 rounded text-slate-400">
                        {log.actor.name} ({log.actor.role})
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Parcel Specs summary */}
          <div className="mt-6 border-t border-slate-800 pt-4 space-y-2 text-[10px] font-mono text-slate-400">
            <h5 className="font-bold uppercase tracking-wider text-slate-500">Parcel Specs</h5>
            <div className="grid grid-cols-2 gap-2 bg-slate-950/40 p-2.5 rounded-lg">
              <p>
                Dimensions:{' '}
                <span className="text-slate-200">
                  {trackingOrder.length}x{trackingOrder.width}x{trackingOrder.height}cm
                </span>
              </p>
              <p>
                Chargeable Weight: <span className="text-slate-200">{trackingOrder.chargeableWeight}kg</span>
              </p>
              <p>
                Order Type: <span className="text-slate-200">{trackingOrder.orderType}</span>
              </p>
              <p>
                Total Billing: <span className="text-indigo-400 font-bold">₹{trackingOrder.totalCharge}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
