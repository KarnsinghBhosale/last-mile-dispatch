import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

interface Props {
  orderId: string;
  allowed: string[];
  update: (id: string, status: string, notes: string) => Promise<void>;
}

export function StatusForm({ orderId, allowed, update }: Props) {
  const [status, setStatus] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  async function submit() {
    if (!status || (status === 'FAILED' && !notes.trim())) {
      setError('Choose a status and give a reason for failed deliveries.');
      return;
    }
    setSaving(true);
    try {
      await update(orderId, status, status === 'FAILED' ? notes.trim() : '');
      setStatus('');
      setNotes('');
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <label className="text-[10px] text-slate-400">Update Status To</label>
        <select
          onChange={(e) => setStatus(e.target.value)}
          value={status}
          className="w-full p-2.5 rounded-lg border border-slate-800 bg-slate-950 text-slate-200 text-xs focus:outline-none"
        >
          <option value="" disabled>
            -- Select status update --
          </option>
          {allowed.map((st) => (
            <option key={st} value={st}>
              {st.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
      </div>

      {status === 'FAILED' && (
        <div className="space-y-1">
          <label className="text-[10px] text-rose-400">Reason for Failure (Required)</label>
          <textarea
            required
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full p-2 rounded-lg border border-slate-800 bg-slate-950 text-slate-200 text-xs focus:outline-none"
            placeholder="e.g. Recipient was not reachable, Incorrect address"
            rows={2}
          />
        </div>
      )}

      {error && <p className="text-[10px] text-rose-400 font-mono">{error}</p>}

      <button
        disabled={saving}
        onClick={submit}
        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-lg text-xs transition-colors flex items-center justify-center gap-1"
      >
        <CheckCircle2 size={13} />
        <span>Submit Status Update</span>
      </button>
    </div>
  );
}
