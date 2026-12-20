import { ShieldAlert, Truck } from 'lucide-react';
import type { Dashboard } from '../useDashboard';

export function Login({
  handleAuthSubmit,
  isLogin,
  setIsLogin,
  authEmail,
  setAuthEmail,
  authPassword,
  setAuthPassword,
  authName,
  setAuthName,
  authRole,
  setAuthRole,
  authError,
  setAuthError,
}: Dashboard['login']) {
  return (
    <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center px-4 relative overflow-hidden">
      {/* Decorative Glowing Orbs */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-pink-600/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md glass-card rounded-2xl p-8 relative z-10">
        <div className="flex flex-col items-center mb-6">
          <div className="bg-indigo-650/20 text-indigo-400 p-3.5 rounded-xl border border-indigo-500/20 mb-3 shadow-lg">
            <Truck size={32} />
          </div>
          <h1 className="text-2xl font-black text-slate-100 tracking-tight select-none">
            Last-Mile Dispatch
          </h1>
          <p className="text-xs text-indigo-400 font-mono">Enterprise Logistics Network</p>
        </div>

        <form onSubmit={handleAuthSubmit} className="space-y-4">
          {authError && (
            <div className="p-3 bg-rose-950/60 border border-rose-800/40 text-rose-200 rounded-xl text-xs flex items-center gap-2">
              <ShieldAlert size={16} />
              <span>{authError}</span>
            </div>
          )}

          {!isLogin && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400">Full Name</label>
              <input
                type="text"
                required
                value={authName}
                onChange={(e) => setAuthName(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                placeholder="e.g. John Doe"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400">Email Address</label>
            <input
              type="email"
              required
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 text-sm focus:border-indigo-500 focus:outline-none transition-colors"
              placeholder="you@domain.com"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400">Password</label>
            <input
              type="password"
              required
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 text-sm focus:border-indigo-500 focus:outline-none transition-colors"
              placeholder="••••••••"
            />
          </div>

          {!isLogin && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 font-mono">
                Select Application Role
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setAuthRole('CUSTOMER')}
                  className={`p-2.5 rounded-xl border text-sm font-semibold transition-all ${authRole === 'CUSTOMER' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'}`}
                >
                  Customer
                </button>
                <button
                  type="button"
                  onClick={() => setAuthRole('AGENT')}
                  className={`p-2.5 rounded-xl border text-sm font-semibold transition-all ${authRole === 'AGENT' ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'}`}
                >
                  Delivery Agent
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-bold transition-all transform active:scale-95 shadow-lg shadow-indigo-550/20"
          >
            {isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-400">
          {isLogin ? "Don't have an account?" : 'Already registered?'}
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setAuthError('');
            }}
            className="text-indigo-400 font-bold ml-1.5 hover:underline"
          >
            {isLogin ? 'Register now' : 'Sign in instead'}
          </button>
        </div>

        {/* Quick Demo Logins Helper */}
        <div className="mt-6 border-t border-slate-800/80 pt-4 space-y-2">
          <h4 className="text-[10px] uppercase font-bold tracking-wider text-slate-500 font-mono text-center">
            Demo Quick Logins
          </h4>
          <div className="grid grid-cols-3 gap-2 text-[10px]">
            <button
              onClick={() => {
                setAuthEmail('admin@lastmile.com');
                setAuthPassword('admin123');
                setIsLogin(true);
              }}
              className="bg-slate-950 hover:bg-slate-800 border border-slate-850 rounded px-1 py-1.5 font-mono text-slate-300 transition-colors"
            >
              Admin
            </button>
            <button
              onClick={() => {
                setAuthEmail('customer1@lastmile.com');
                setAuthPassword('customer123');
                setIsLogin(true);
              }}
              className="bg-slate-950 hover:bg-slate-800 border border-slate-850 rounded px-1 py-1.5 font-mono text-slate-300 transition-colors"
            >
              Customer
            </button>
            <button
              onClick={() => {
                setAuthEmail('agent.west@lastmile.com');
                setAuthPassword('agent123');
                setIsLogin(true);
              }}
              className="bg-slate-950 hover:bg-slate-800 border border-slate-850 rounded px-1 py-1.5 font-mono text-slate-300 transition-colors"
            >
              Agent (West)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
