import type { Dashboard } from '../useDashboard';

export function Rates({
  handleUpdateRates,
  rateB2C,
  setRateB2C,
  rateB2B,
  setRateB2B,
  rateSuccess,
}: Dashboard['rates']) {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
        <div>
          <h3 className="font-bold text-lg text-slate-100">Rate Cards Control Center</h3>
          <p className="text-xs text-slate-400">
            Manage separate rate cards for B2B and B2C logistics channels
          </p>
        </div>
        {rateSuccess && (
          <span className="text-xs font-mono text-indigo-400 bg-indigo-950/50 border border-indigo-900/30 px-3 py-1 rounded-full">
            {rateSuccess}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* B2C Configuration card */}
        {rateB2C && (
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h4 className="font-bold text-slate-200">B2C Retail Delivery Rate Card</h4>
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-pink-950 text-pink-300 font-bold border border-pink-900/40">
                B2C
              </span>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400">Base Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={rateB2C.baseWeight}
                    onChange={(e) => setRateB2C({ ...rateB2C, baseWeight: parseFloat(e.target.value) })}
                    className="w-full p-2 rounded bg-slate-950 border border-slate-850 text-slate-200 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400">Base Cost (₹)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={rateB2C.baseRate}
                    onChange={(e) => setRateB2C({ ...rateB2C, baseRate: parseFloat(e.target.value) })}
                    className="w-full p-2 rounded bg-slate-950 border border-slate-850 text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400">Additional Weight Rate (₹/kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={rateB2C.additionalWeightRate}
                    onChange={(e) =>
                      setRateB2C({ ...rateB2C, additionalWeightRate: parseFloat(e.target.value) })
                    }
                    className="w-full p-2 rounded bg-slate-950 border border-slate-850 text-slate-200 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400">Inter-Zone Multiplier</label>
                  <input
                    type="number"
                    step="0.05"
                    value={rateB2C.interZoneMultiplier}
                    onChange={(e) =>
                      setRateB2C({ ...rateB2C, interZoneMultiplier: parseFloat(e.target.value) })
                    }
                    className="w-full p-2 rounded bg-slate-950 border border-slate-850 text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400">COD Surcharge Fee (₹)</label>
                <input
                  type="number"
                  step="0.1"
                  value={rateB2C.codSurcharge}
                  onChange={(e) => setRateB2C({ ...rateB2C, codSurcharge: parseFloat(e.target.value) })}
                  className="w-full p-2 rounded bg-slate-950 border border-slate-850 text-slate-200 focus:outline-none"
                />
              </div>

              <button
                onClick={() => handleUpdateRates('B2C', rateB2C)}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-xl text-xs transition-colors"
              >
                Apply B2C Rates
              </button>
            </div>
          </div>
        )}

        {/* B2B Configuration card */}
        {rateB2B && (
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h4 className="font-bold text-slate-200">B2B Enterprise Rate Card</h4>
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 font-bold border border-indigo-900/40 font-bold">
                B2B
              </span>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400">Base Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={rateB2B.baseWeight}
                    onChange={(e) => setRateB2B({ ...rateB2B, baseWeight: parseFloat(e.target.value) })}
                    className="w-full p-2 rounded bg-slate-950 border border-slate-850 text-slate-200 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400">Base Cost (₹)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={rateB2B.baseRate}
                    onChange={(e) => setRateB2B({ ...rateB2B, baseRate: parseFloat(e.target.value) })}
                    className="w-full p-2 rounded bg-slate-950 border border-slate-850 text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400">Additional Weight Rate (₹/kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={rateB2B.additionalWeightRate}
                    onChange={(e) =>
                      setRateB2B({ ...rateB2B, additionalWeightRate: parseFloat(e.target.value) })
                    }
                    className="w-full p-2 rounded bg-slate-950 border border-slate-850 text-slate-200 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400">Inter-Zone Multiplier</label>
                  <input
                    type="number"
                    step="0.05"
                    value={rateB2B.interZoneMultiplier}
                    onChange={(e) =>
                      setRateB2B({ ...rateB2B, interZoneMultiplier: parseFloat(e.target.value) })
                    }
                    className="w-full p-2 rounded bg-slate-950 border border-slate-850 text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400">COD Surcharge Fee (₹)</label>
                <input
                  type="number"
                  step="0.1"
                  value={rateB2B.codSurcharge}
                  onChange={(e) => setRateB2B({ ...rateB2B, codSurcharge: parseFloat(e.target.value) })}
                  className="w-full p-2 rounded bg-slate-950 border border-slate-850 text-slate-200 focus:outline-none"
                />
              </div>

              <button
                onClick={() => handleUpdateRates('B2B', rateB2B)}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-xl text-xs transition-colors"
              >
                Apply B2B Rates
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
