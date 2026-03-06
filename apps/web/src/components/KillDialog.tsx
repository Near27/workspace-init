import { useState } from 'react';
import type { LaunchResult } from '../api';
import { useAvailableApps, useKillApps } from '../hooks';

const APP_ICONS: Record<string, string> = {
  onenote: '📓', vscode: '💻', finder: '📂', terminal: '🖥️',
  chrome: '🌐', safari: '🧭', dataspell: '📊', postman: '📮',
  applenotes: '📝', slack: '💬', amphetamine: '☕', vpn: '🔒',
};

interface KillDialogProps {
  onClose: () => void;
}

export function KillDialog({ onClose }: KillDialogProps) {
  const { data: apps, isLoading } = useAvailableApps();
  const killMut = useKillApps();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [results, setResults] = useState<LaunchResult[] | null>(null);

  const toggle = (name: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const handleKill = () => {
    killMut.mutate([...selected], {
      onSuccess: (data) => setResults(data.results),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-slate-800 rounded-xl shadow-2xl w-full max-w-md mx-4 max-h-[80vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b border-slate-700">
          <h2 className="text-lg font-semibold text-white">Kill Applications</h2>
          <p className="text-xs text-slate-400 mt-1">Select apps to force-quit</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {isLoading ? (
            <p className="text-slate-500 text-sm">Loading apps...</p>
          ) : results ? (
            <div className="space-y-2">
              {results.map((r) => (
                <div key={r.app} className="flex items-center gap-2 text-sm">
                  <span>{r.status === 'killed' ? '✅' : '❌'}</span>
                  <span className="capitalize">{r.app}</span>
                  {r.error && <span className="text-red-400 text-xs">— {r.error}</span>}
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-1">
              {apps?.map((appName) => (
                <label
                  key={appName}
                  className="flex items-center gap-3 px-3 py-2 rounded hover:bg-slate-700/50 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selected.has(appName)}
                    onChange={() => toggle(appName)}
                    className="rounded"
                  />
                  <span className="text-base">{APP_ICONS[appName] ?? '🔧'}</span>
                  <span className="text-sm text-slate-200 capitalize">{appName}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-700 flex gap-2 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm rounded transition-colors"
          >
            {results ? 'Close' : 'Cancel'}
          </button>
          {!results && (
            <button
              onClick={handleKill}
              disabled={selected.size === 0 || killMut.isPending}
              className="px-4 py-2 bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded transition-colors"
            >
              {killMut.isPending ? 'Killing...' : `Kill ${selected.size} app${selected.size !== 1 ? 's' : ''}`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
