import { Calculator, PlusCircle, Scale, ShieldAlert } from 'lucide-react';
import type { Dashboard } from '../useDashboard';

export function CalculatorPage({
  calculateEstimate,
  submitOrder,
  calcLength,
  setCalcLength,
  calcWidth,
  setCalcWidth,
  calcHeight,
  setCalcHeight,
  calcActualWeight,
  setCalcActualWeight,
  calcOrderType,
  setCalcOrderType,
  calcPaymentType,
  setCalcPaymentType,
  calcPickupPincode,
  setCalcPickupPincode,
  calcDropPincode,
  setCalcDropPincode,
  calcResult,
  calcError,
  orderPickupAddress,
  setOrderPickupAddress,
  orderDropAddress,
  setOrderDropAddress,
}: Dashboard['calculator']) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Form Card */}
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
          <Calculator className="text-indigo-400" size={22} />
          <h3 className="font-bold text-lg text-slate-100">Interactive Billing Estimator</h3>
        </div>

        <form onSubmit={calculateEstimate} className="space-y-4">
          {/* Dimensions Box */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400">Dimensions (L × W × H in cm)</label>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <input
                  type="number"
                  required
                  value={calcLength}
                  onChange={(e) => setCalcLength(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-800 bg-slate-950 text-slate-200 text-sm focus:border-indigo-500 focus:outline-none"
                  placeholder="Length"
                />
                <span className="text-[9px] text-slate-500 font-mono">Length</span>
              </div>
              <div>
                <input
                  type="number"
                  required
                  value={calcWidth}
                  onChange={(e) => setCalcWidth(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-800 bg-slate-950 text-slate-200 text-sm focus:border-indigo-500 focus:outline-none"
                  placeholder="Width"
                />
                <span className="text-[9px] text-slate-500 font-mono">Width</span>
              </div>
              <div>
                <input
                  type="number"
                  required
                  value={calcHeight}
                  onChange={(e) => setCalcHeight(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-800 bg-slate-950 text-slate-200 text-sm focus:border-indigo-500 focus:outline-none"
                  placeholder="Height"
                />
                <span className="text-[9px] text-slate-500 font-mono">Height</span>
              </div>
            </div>
          </div>

          {/* Weight Box */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400">Actual Package Weight (kg)</label>
            <div className="relative">
              <input
                type="number"
                step="0.01"
                required
                value={calcActualWeight}
                onChange={(e) => setCalcActualWeight(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-800 bg-slate-950 text-slate-200 text-sm focus:border-indigo-500 focus:outline-none pl-9"
              />
              <Scale className="absolute left-3 top-3.5 text-slate-500" size={14} />
            </div>
          </div>

          {/* Pricing and Payment Options */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400">Order Channel</label>
              <select
                value={calcOrderType}
                onChange={(e) => setCalcOrderType(e.target.value as typeof calcOrderType)}
                className="w-full p-2.5 rounded-xl border border-slate-800 bg-slate-950 text-slate-200 text-sm focus:border-indigo-500 focus:outline-none"
              >
                <option value="B2C">B2C (Retail Delivery)</option>
                <option value="B2B">B2B (Bulk / Logistics)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400">Payment Term</label>
              <select
                value={calcPaymentType}
                onChange={(e) => setCalcPaymentType(e.target.value as typeof calcPaymentType)}
                className="w-full p-2.5 rounded-xl border border-slate-800 bg-slate-950 text-slate-200 text-sm focus:border-indigo-500 focus:outline-none"
              >
                <option value="PREPAID">Prepaid</option>
                <option value="COD">Cash On Delivery (COD)</option>
              </select>
            </div>
          </div>

          {/* Pincodes */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400">Pickup Pincode</label>
              <input
                type="text"
                required
                value={calcPickupPincode}
                onChange={(e) => setCalcPickupPincode(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-800 bg-slate-950 text-slate-200 text-sm focus:border-indigo-500 focus:outline-none"
                placeholder="e.g. 400001"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400">Drop Pincode</label>
              <input
                type="text"
                required
                value={calcDropPincode}
                onChange={(e) => setCalcDropPincode(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-800 bg-slate-950 text-slate-200 text-sm focus:border-indigo-500 focus:outline-none"
                placeholder="e.g. 560001"
              />
            </div>
          </div>

          {/* Available Zones hint */}
          <div className="text-[10px] text-slate-500 bg-slate-950 p-2 rounded-lg leading-tight font-mono">
            💡 <strong>Logistics Hub pincodes for testing:</strong>
            <br />
            West: 400001-400004 | South: 560001-560004 | North: 110001-110004 | East: 700001-700004
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-all shadow-md active:scale-95"
          >
            Calculate Pricing Estimate
          </button>
        </form>
      </div>

      {/* Estimate Breakdown Card */}
      <div className="space-y-6">
        {calcError && (
          <div className="p-4 bg-rose-950/60 border border-rose-800/40 text-rose-200 rounded-2xl text-xs flex items-center gap-2">
            <ShieldAlert size={20} />
            <span>{calcError}</span>
          </div>
        )}

        {calcResult ? (
          <div className="glass-card rounded-2xl p-6 space-y-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-indigo-600 text-white text-[9px] uppercase font-bold font-mono px-3 py-1 rounded-bl-xl">
              Estimate Ready
            </div>

            <h4 className="font-bold text-slate-200 text-sm tracking-wider uppercase font-mono">
              Bill Breakdown
            </h4>

            <div className="space-y-3 font-mono text-xs">
              {/* Metric specs */}
              <div className="grid grid-cols-2 gap-4 bg-slate-950/50 p-3 rounded-xl border border-slate-850">
                <div>
                  <span className="text-slate-500 block text-[9px] uppercase">Volumetric Weight</span>
                  <span className="font-bold text-slate-200 text-sm">{calcResult.volumetricWeight} kg</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[9px] uppercase">Chargeable Weight</span>
                  <span className="font-bold text-indigo-400 text-sm">{calcResult.chargeableWeight} kg</span>
                </div>
              </div>

              {/* Route specs */}
              <div className="grid grid-cols-2 gap-4 border-b border-slate-900 pb-3">
                <div>
                  <span className="text-slate-500 block text-[9px]">PICKUP HUB</span>
                  <span className="font-bold text-slate-300">{calcResult.pickupZoneName}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[9px]">DROP HUB</span>
                  <span className="font-bold text-slate-300">{calcResult.dropZoneName}</span>
                </div>
              </div>

              {/* Price lines */}
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-400">Base Weight Rate:</span>
                  <span className="text-slate-200">₹{calcResult.baseCharge.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Additional Weight surcharge:</span>
                  <span className="text-slate-200">₹{calcResult.weightCharge.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Inter-Zone Multiplier:</span>
                  <span className="text-slate-200">x{calcResult.zoneMultiplierApplied}</span>
                </div>
                {calcResult.codSurcharge > 0 && (
                  <div className="flex justify-between text-indigo-400">
                    <span>COD Payment Fee:</span>
                    <span>₹{calcResult.codSurcharge.toFixed(2)}</span>
                  </div>
                )}
              </div>

              {/* Total */}
              <div className="border-t border-slate-800 pt-3 flex justify-between items-baseline">
                <span className="text-slate-300 font-bold font-sans text-sm">Grand Total (Net):</span>
                <span className="text-2xl font-black text-indigo-400">
                  ₹{calcResult.totalCharge.toFixed(2)}
                </span>
              </div>
            </div>

            {/* CONFIRMATION ADDRESS FORM */}
            <div className="border-t border-slate-800 pt-4 space-y-3">
              <h5 className="text-xs font-bold text-slate-200">Submit Delivery Details</h5>
              <form onSubmit={submitOrder} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400">Full Pickup Address</label>
                  <input
                    type="text"
                    required
                    value={orderPickupAddress}
                    onChange={(e) => setOrderPickupAddress(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-850 bg-slate-950 text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                    placeholder="Street, Building, Floor, Landmark"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400">Full Drop Address</label>
                  <input
                    type="text"
                    required
                    value={orderDropAddress}
                    onChange={(e) => setOrderDropAddress(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-850 bg-slate-950 text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                    placeholder="Recipient Address Details"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-pink-600 hover:bg-pink-700 text-white font-bold py-2.5 rounded-xl text-xs transition-all flex items-center justify-center gap-1 shadow-lg active:scale-95"
                >
                  <PlusCircle size={14} />
                  <span>Confirm and File Dispatch</span>
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="glass-card rounded-2xl p-6 text-center py-12 text-slate-500 text-sm">
            Enter package specifications and calculate to view the real-time breakdown.
          </div>
        )}
      </div>
    </div>
  );
}
