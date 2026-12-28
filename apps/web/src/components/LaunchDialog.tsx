import { useState } from 'react';
import type { Project } from '../types';
import type { LaunchResult } from '../api';
import { useLaunchProject } from '../hooks';

const APP_ICONS: Record<string, string> = {
  onenote: '📓', vscode: '💻', finder: '📂', terminal: '🖥️',
  chrome: '🌐', safari: '🧭', dataspell: '📊', postman: '📮',
  applenotes: '📝', slack: '💬', amphetamine: '☕', vpn: '🔒',
  teams: '👥', outlook: '📧', ghostty: '👻', android_studio: '🤖',
};

interface LaunchDialogProps {
  project: Project;
  onClose: () => void;
}

export function LaunchDialog({ project, onClose }: LaunchDialogProps) {
  const allScopeIds = project.scopes.map((s) => s.id);
  const [selected, setSelected] = useState<Set<string>>(() => new Set(allScopeIds));
  const launchMut = useLaunchProject();
  const [results, setResults] = useState<LaunchResult[] | null>(null);

  const toggle = (scopeId: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(scopeId)) next.delete(scopeId);
      else next.add(scopeId);
      return next;
    });
  };

  const selectAll = () => setSelected(new Set(allScopeIds));
  const selectNone = () => setSelected(new Set());

  const handleLaunch = () => {
    // Use scopeIds for precise scope-level selection
    const scopeIds = selected.size === allScopeIds.length ? undefined : [...selected];
    launchMut.mutate(
      { projectSlug: project.slug, scopeIds },
      { onSuccess: (data) => setResults(data.results) },
    );
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-slate-800 rounded-xl shadow-2xl w-full max-w-md mx-4 max-h-[80vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-slate-700">
          <h2 className="text-lg font-semibold text-white">
            Launch: {project.name}
          </h2>
          <div className="flex gap-3 mt-2">
            <button onClick={selectAll} className="text-xs text-blue-400 hover:underline">
              Select all
            </button>
            <button onClick={selectNone} className="text-xs text-blue-400 hover:underline">
              Select none
            </button>
          </div>
        </div>

        {/* App checkboxes or results */}
        <div className="flex-1 overflow-y-auto p-4">
          {results ? (
            <div className="space-y-2">
              {results.map((r, i) => (
                <div key={r.scopeId ?? `${r.app}-${i}`} className="flex items-center gap-2 text-sm">
                  <span>{r.status === 'opened' ? '✅' : r.status === 'skipped' ? '⏭️' : '❌'}</span>
                  <span className="capitalize">{r.app}</span>
                  {r.error && <span className="text-red-400 text-xs">— {r.error}</span>}
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-1">
              {project.scopes
                .sort((a, b) => a.order - b.order)
                .map((scope) => {
                  let firstVal = '';
                  try {
                    const vals: string[] = JSON.parse(scope.values);
                    firstVal = vals[0] ?? '';
                  } catch {
                    firstVal = scope.values;
                  }
                  return (
                    <label
                      key={scope.id}
                      className="flex items-center gap-3 px-3 py-2 rounded hover:bg-slate-700/50 cursor-pointer transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={selected.has(scope.id)}
                        onChange={() => toggle(scope.id)}
                        className="rounded"
                      />
                      <span className="text-base">{APP_ICONS[scope.appName] ?? '🔧'}</span>
                      <span className="text-sm text-slate-200 capitalize">{scope.appName}</span>
                      <span className="text-xs text-slate-500 ml-auto truncate max-w-[150px]" title={firstVal}>
                        {firstVal}
                      </span>
                    </label>
                  );
                })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-700 flex gap-2 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm rounded transition-colors"
          >
            {results ? 'Close' : 'Cancel'}
          </button>
          {!results && (
            <button
              onClick={handleLaunch}
              disabled={selected.size === 0 || launchMut.isPending}
              className="px-4 py-2 bg-green-600 hover:bg-green-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded transition-colors"
            >
              {launchMut.isPending ? 'Launching...' : `Launch ${selected.size} app${selected.size !== 1 ? 's' : ''}`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
