import {
  Calculator,
  LayoutDashboard,
  LogOut,
  Map,
  Package,
  Percent,
  Sparkles,
  Truck,
  User,
  UserCheck,
  Users,
} from 'lucide-react';
import { SimulatedNotificationPanel } from './components/SimulatedNotificationPanel.js';
import { Login } from './pages/Login';
import { CalculatorPage } from './pages/Calculator';
import { Shipments } from './pages/Shipments';
import { Tracking } from './pages/Tracking';
import { Assignments } from './pages/Assignments';
import { Profile } from './pages/Profile';
import { Dispatch } from './pages/Dispatch';
import { Zones } from './pages/Zones';
import { Rates } from './pages/Rates';
import { Agents } from './pages/Agents';
import { useDashboard } from './useDashboard';

export default function App() {
  const {
    handleLogout,
    user,
    loading,
    activeTab,
    setActiveTab,
    trackingOrder,
    login,
    calculator,
    shipments,
    tracking,
    assignments,
    profile,
    dispatch,
    zones,
    rates,
    agents,
  } = useDashboard();
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center text-indigo-400">
        <div className="flex flex-col items-center gap-4">
          <Truck size={48} className="animate-bounce" />
          <h2 className="text-xl font-bold animate-pulse">Loading Last-Mile Logistics...</h2>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login {...login} />;
  }

  // ----------------------------------------
  // Main Dashboard View
  // ----------------------------------------
  return (
    <div className="min-h-screen bg-[#0b0f19] flex flex-col text-slate-200 font-sans">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-900 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3 select-none">
          <div className="bg-indigo-600/10 text-indigo-400 p-2 rounded-xl border border-indigo-500/20">
            <Truck size={22} />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight leading-none text-slate-100">
              Last-Mile Delivery
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* User Profile Summary */}
          <div className="flex items-center gap-2.5 bg-slate-900 border border-slate-800 px-3.5 py-1.5 rounded-xl text-xs">
            <User size={14} className="text-indigo-400" />
            <div className="text-left">
              <div className="font-semibold text-slate-200">{user.name}</div>
              <div className="flex items-center gap-1">
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 font-bold border border-indigo-900/40">
                  {user.role}
                </span>
                {user.role === 'AGENT' && (
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${user.agentStatus === 'AVAILABLE' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/40' : 'bg-slate-800 text-slate-400'}`}
                  >
                    {user.agentStatus}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white p-2.5 rounded-xl border border-slate-800 transition-colors"
            title="Log Out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* Main Container Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-6 flex flex-col md:flex-row gap-6">
        {/* Sidebar Navigation */}
        <aside className="w-full md:w-60 shrink-0 flex flex-col space-y-2">
          {/* CUSTOMER PORTAL TABS */}
          {user.role === 'CUSTOMER' && (
            <>
              <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono pl-3 mb-1">
                Customer Actions
              </h5>
              <button
                onClick={() => setActiveTab('calc')}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === 'calc' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-650/20' : 'hover:bg-slate-900 text-slate-400 hover:text-slate-200'}`}
              >
                <Calculator size={18} />
                <span>Rate Calculator</span>
              </button>
              <button
                onClick={() => setActiveTab('orders')}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === 'orders' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-650/20' : 'hover:bg-slate-900 text-slate-400 hover:text-slate-200'}`}
              >
                <Package size={18} />
                <span>My Delivery Orders</span>
              </button>
            </>
          )}

          {/* AGENT PORTAL TABS */}
          {user.role === 'AGENT' && (
            <>
              <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono pl-3 mb-1">
                Agent Console
              </h5>
              <button
                onClick={() => setActiveTab('assigned')}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === 'assigned' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-650/20' : 'hover:bg-slate-900 text-slate-400 hover:text-slate-200'}`}
              >
                <Truck size={18} />
                <span>Assigned Deliveries</span>
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === 'profile' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-650/20' : 'hover:bg-slate-900 text-slate-400 hover:text-slate-200'}`}
              >
                <UserCheck size={18} />
                <span>Shift Status</span>
              </button>
            </>
          )}

          {/* ADMIN PORTAL TABS */}
          {user.role === 'ADMIN' && (
            <>
              <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono pl-3 mb-1">
                Logistics Control
              </h5>
              <button
                onClick={() => setActiveTab('dispatch')}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === 'dispatch' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-650/20' : 'hover:bg-slate-900 text-slate-400 hover:text-slate-200'}`}
              >
                <LayoutDashboard size={18} />
                <span>Dispatch Board</span>
              </button>
              <button
                onClick={() => setActiveTab('zones')}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === 'zones' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-650/20' : 'hover:bg-slate-900 text-slate-400 hover:text-slate-200'}`}
              >
                <Map size={18} />
                <span>Zone Management</span>
              </button>
              <button
                onClick={() => setActiveTab('rates')}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === 'rates' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-650/20' : 'hover:bg-slate-900 text-slate-400 hover:text-slate-200'}`}
              >
                <Percent size={18} />
                <span>Rate Configurations</span>
              </button>
              <button
                onClick={() => setActiveTab('agents')}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === 'agents' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-650/20' : 'hover:bg-slate-900 text-slate-400 hover:text-slate-200'}`}
              >
                <Users size={18} />
                <span>Delivery Fleets</span>
              </button>
            </>
          )}

          {/* Active Tracking Shared tab (Customer / Admin can jump here) */}
          {trackingOrder && (
            <>
              <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono pl-3 mb-1 pt-4">
                Active Session
              </h5>
              <button
                onClick={() => setActiveTab('tracking')}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === 'tracking' ? 'bg-pink-600 text-white shadow-lg' : 'hover:bg-slate-900 text-slate-400'}`}
              >
                <Sparkles size={18} className="text-pink-300 animate-spin" />
                <span>E2E Tracking View</span>
              </button>
            </>
          )}
        </aside>

        {/* Content Display Area */}
        <main className="flex-1 space-y-6">
          {activeTab === 'calc' && user.role === 'CUSTOMER' && <CalculatorPage {...calculator} />}
          {activeTab === 'orders' && user.role === 'CUSTOMER' && <Shipments {...shipments} />}
          {activeTab === 'tracking' && trackingOrder && <Tracking {...tracking} />}
          {activeTab === 'assigned' && user.role === 'AGENT' && <Assignments {...assignments} />}
          {activeTab === 'profile' && user.role === 'AGENT' && <Profile {...profile} />}
          {activeTab === 'dispatch' && user.role === 'ADMIN' && <Dispatch {...dispatch} />}
          {activeTab === 'zones' && user.role === 'ADMIN' && <Zones {...zones} />}
          {activeTab === 'rates' && user.role === 'ADMIN' && <Rates {...rates} />}
          {activeTab === 'agents' && user.role === 'ADMIN' && <Agents {...agents} />}
        </main>
      </div>

      {/* Floating Developer Notifications Overlay */}
      {user?.role === 'ADMIN' && <SimulatedNotificationPanel />}
    </div>
  );
}
