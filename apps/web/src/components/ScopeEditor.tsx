import { useState } from 'react';

const VALUE_HINTS: Record<string, string> = {
  onenote: 'onenote: URL (e.g., onenote:https://...)',
  vscode: 'Full path to .code-workspace or folder (e.g., /Users/.../project.code-workspace)',
  finder: 'Full folder path (e.g., /Users/.../Documents)',
  terminal: 'Full path to iTerm Python script',
  chrome: 'Profile script name (e.g., chrome-personal.sh) or URL',
  safari: 'URL to open (e.g., https://example.com)',
  dataspell: 'Full path to DataSpell project folder',
  postman: 'Leave empty to just open Postman',
  applenotes: 'notes:// URL (e.g., notes://showNote?identifier=XXX) or note ID',
  slack: 'Leave empty to just open Slack',
  amphetamine: 'Leave empty for default 6h session',
  vpn: 'VPN connection name or leave empty',
  teams: 'Leave empty to open Teams, or teams:// deep link URL',
  outlook: 'Leave empty to open Outlook, or mailto: URL',
  ghostty: 'Working directory path or leave empty',
  android_studio: 'Full path to Android project or leave empty',
};

interface ScopeEditorProps {
  availableApps: string[];
  initial?: { appName: string; values: string[]; notes?: string | null };
  onSave: (scope: { appName: string; values: string[]; notes?: string }) => void;
  onClose: () => void;
}

export function ScopeEditor({ availableApps, initial, onSave, onClose }: ScopeEditorProps) {
  const [appName, setAppName] = useState(initial?.appName ?? (availableApps[0] || ''));
  const [values, setValues] = useState<string[]>(initial?.values?.length ? initial.values : ['']);
  const [notes, setNotes] = useState(initial?.notes ?? '');

  const addValue = () => setValues([...values, '']);
  const removeValue = (i: number) => setValues(values.filter((_, idx) => idx !== i));
  const updateValue = (i: number, v: string) => {
    const next = [...values];
    next[i] = v;
    setValues(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const filteredValues = values.filter((v) => v.trim());
    if (!appName) return;
    onSave({
      appName,
      values: filteredValues, // Can be empty - just opens the app without arguments
      notes: notes.trim() || undefined,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-slate-800 rounded-xl shadow-2xl w-full max-w-md mx-4 max-h-[80vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          <div className="p-4 border-b border-slate-700">
            <h2 className="text-lg font-semibold text-white">
              {initial ? 'Edit Scope' : 'Add Scope'}
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">App Type</label>
              <select
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-sm text-slate-200 focus:outline-none focus:border-blue-500"
              >
                {availableApps.map((app) => (
                  <option key={app} value={app}>
                    {app}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Values
              </label>
              <p className="text-xs text-slate-500 mb-2">
                {VALUE_HINTS[appName] ?? 'Enter values for this app'}
              </p>
              <div className="space-y-2">
                {values.map((v, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      type="text"
                      value={v}
                      onChange={(e) => updateValue(i, e.target.value)}
                      placeholder={VALUE_HINTS[appName] ?? 'Value'}
                      className="flex-1 px-3 py-2 bg-slate-700 border border-slate-600 rounded text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                    />
                    {values.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeValue(i)}
                        className="px-2 text-slate-400 hover:text-red-400 transition-colors"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={addValue}
                className="mt-2 text-xs text-blue-400 hover:text-blue-300 transition-colors"
              >
                + Add value
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Notes <span className="text-slate-500">(optional)</span>
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional notes for this scope"
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="p-4 border-t border-slate-700 flex gap-2 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm rounded transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!appName}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded transition-colors"
            >
              {initial ? 'Save' : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
