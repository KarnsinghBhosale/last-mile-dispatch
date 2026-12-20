import { useEffect, useState } from 'react';
import { api } from '../utils/api.js';
import { Bell, MessageSquare, RefreshCw, X } from 'lucide-react';

interface SMSLog {
  id: string;
  recipient: string;
  message: string;
  sentAt: string;
}

export function SimulatedNotificationPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [smsLogs, setSmsLogs] = useState<SMSLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastCheck, setLastCheck] = useState<Date>(new Date());

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const logs = await api.getSimulatedSMS();
      setSmsLogs(logs);
      setLastCheck(new Date());
    } catch (error) {
      console.error('Failed to fetch simulated SMS logs', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    // Poll every 5 seconds for new logs
    const interval = setInterval(fetchLogs, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* Floating Bell Trigger */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-indigo-600 hover:bg-indigo-700 text-white p-4 rounded-full shadow-2xl flex items-center justify-center transition-all hover:scale-110 z-50 animate-bounce"
        title="Developer Notification Hub (Simulated SMS)"
      >
        <div className="relative">
          <Bell size={24} />
          {smsLogs.length > 0 && (
            <span className="absolute -top-2 -right-2 bg-rose-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center border-2 border-slate-900">
              {smsLogs.length}
            </span>
          )}
        </div>
      </button>

      {/* Slide-out Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-md h-full bg-slate-900 border-l border-slate-800 text-slate-100 flex flex-col shadow-2xl transition-all animate-in slide-in-from-right duration-300">
            {/* Header */}
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
              <div className="flex items-center gap-2">
                <MessageSquare className="text-indigo-400" size={20} />
                <div>
                  <h3 className="font-bold text-lg text-slate-100">Dev Notification Hub</h3>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={fetchLogs}
                  disabled={loading}
                  className={`p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ${loading ? 'animate-spin' : ''}`}
                  title="Force Refresh"
                >
                  <RefreshCw size={16} />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>



            {/* List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {smsLogs.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-sm">
                  No SMS logs yet. Create an order or update status to trigger!
                </div>
              ) : (
                smsLogs.map((log) => (
                  <div key={log.id} className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2 hover:border-slate-700 transition-all">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-mono text-indigo-400 font-semibold bg-indigo-950/40 px-2 py-0.5 rounded-md">
                        {log.recipient}
                      </span>
                      <span className="text-slate-500">
                        {new Date(log.sentAt).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed font-sans">
                      {log.message}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-950 text-center text-xs text-slate-500">
              Last checked: {lastCheck.toLocaleTimeString()}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
