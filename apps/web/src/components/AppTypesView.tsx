import { useState, useMemo } from 'react';
import type { AppDefinition } from '../types';
import {
  useAppDefinitions,
  useCreateAppDefinition,
  useUpdateAppDefinition,
  useDeleteAppDefinition,
  useTestLauncher,
  useSampleValues,
} from '../hooks';

const BUILTIN_DEFAULTS: { name: string; displayName: string; icon: string; description: string; openScript: string; killScript: string }[] = [
  { name: 'onenote', displayName: 'OneNote', icon: '📓', description: 'Opens OneNote notebook via onenote: URL', openScript: 'scripts/apps/onenote/onenote.sh', killScript: 'scripts/apps/onenote/kill-onenote.sh' },
  { name: 'vscode', displayName: 'VS Code', icon: '💻', description: 'Opens VS Code Insiders with workspace/folder', openScript: 'scripts/apps/vscode/vscode.sh', killScript: 'scripts/apps/vscode/kill-vscode.sh' },
  { name: 'finder', displayName: 'Finder', icon: '📂', description: 'Opens Finder at a folder path', openScript: 'scripts/apps/finder/finder.sh', killScript: 'scripts/apps/finder/kill-finder.sh' },
  { name: 'terminal', displayName: 'Terminal', icon: '🖥️', description: 'Opens iTerm2 via Python API script', openScript: 'scripts/apps/terminal/terminal.sh', killScript: 'scripts/apps/terminal/kill-terminal.sh' },
  { name: 'chrome', displayName: 'Chrome', icon: '🌐', description: 'Opens Chrome profile/tabs via shell scripts', openScript: 'scripts/apps/chrome/chrome-open.sh', killScript: 'scripts/apps/chrome/kill-chrome.sh' },
  { name: 'safari', displayName: 'Safari', icon: '🧭', description: 'Opens Safari and activates app', openScript: 'scripts/apps/safari/safari.sh', killScript: 'scripts/apps/safari/kill-safari.sh' },
  { name: 'dataspell', displayName: 'DataSpell', icon: '📊', description: 'Opens JetBrains DataSpell project', openScript: 'scripts/apps/dataspell/dataspell.sh', killScript: 'scripts/apps/dataspell/kill-dataspell.sh' },
  { name: 'postman', displayName: 'Postman', icon: '📮', description: 'Opens Postman app', openScript: 'scripts/apps/postman/postman.sh', killScript: 'scripts/apps/postman/kill-postman.sh' },
  { name: 'applenotes', displayName: 'Apple Notes', icon: '📝', description: 'Opens Apple Notes via notes:// URL', openScript: 'scripts/apps/applenotes/applenotes.sh', killScript: '' },
  { name: 'slack', displayName: 'Slack', icon: '💬', description: 'Opens Slack app', openScript: 'scripts/apps/slack/slack.sh', killScript: 'scripts/apps/slack/kill-slack.sh' },
  { name: 'amphetamine', displayName: 'Amphetamine', icon: '☕', description: 'Starts Amphetamine keep-awake session', openScript: 'scripts/apps/amphetamine/amphetamine.sh', killScript: 'scripts/apps/amphetamine/kill-amphetamine.sh' },
  { name: 'vpn', displayName: 'VPN', icon: '🔒', description: 'Connects/disconnects VPN', openScript: 'scripts/apps/vpn/vpn.sh', killScript: 'scripts/apps/vpn/kill-vpn.sh' },
];

const BUILTIN_NAMES = new Set(BUILTIN_DEFAULTS.map((a) => a.name));

interface UnifiedApp {
  name: string;
  displayName: string;
  icon: string;
  description: string;
  openScript: string;
  killScript: string;
  isBuiltIn: boolean;
  dbRecord?: AppDefinition;
}

function AppDefinitionForm({
  initial,
  isBuiltIn,
  onSave,
  onCancel,
  isPending,
}: {
  initial?: Partial<AppDefinition> & { name: string; displayName: string };
  isBuiltIn: boolean;
  onSave: (data: { name: string; displayName: string; openScript?: string; killScript?: string; icon?: string }) => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [displayName, setDisplayName] = useState(initial?.displayName ?? '');
  const [openScript, setOpenScript] = useState(initial?.openScript ?? '');
  const [killScript, setKillScript] = useState(initial?.killScript ?? '');
  const [icon, setIcon] = useState(initial?.icon ?? '🔧');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !displayName.trim()) return;
    onSave({
      name: name.trim(),
      displayName: displayName.trim(),
      openScript: openScript.trim() || undefined,
      killScript: killScript.trim() || undefined,
      icon: icon.trim() || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 space-y-3 border-t border-slate-700">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Name (identifier)</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isBuiltIn || !!initial}
            placeholder="myapp"
            className="w-full px-3 py-1.5 bg-slate-700 border border-slate-600 rounded text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 disabled:opacity-50"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Display Name</label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="My App"
            className="w-full px-3 py-1.5 bg-slate-700 border border-slate-600 rounded text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1">Icon</label>
        <input
          type="text"
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          className="w-16 px-3 py-1.5 bg-slate-700 border border-slate-600 rounded text-sm text-center focus:outline-none focus:border-blue-500"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1">
          Open Script Path {isBuiltIn && <span className="text-slate-600">(overrides built-in launcher)</span>}
        </label>
        <input
          type="text"
          value={openScript}
          onChange={(e) => setOpenScript(e.target.value)}
          placeholder="scripts/apps/myapp/open.sh"
          className="w-full px-3 py-1.5 bg-slate-700 border border-slate-600 rounded text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 font-mono"
        />
        <p className="text-xs text-slate-500 mt-1">
          {isBuiltIn
            ? 'Optional — leave empty to use the built-in launcher code.'
            : 'Path relative to API root, e.g. scripts/apps/myapp/myapp.sh — receives scope values as arguments.'}
        </p>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1">Kill Script Path</label>
        <input
          type="text"
          value={killScript}
          onChange={(e) => setKillScript(e.target.value)}
          placeholder="scripts/apps/myapp/kill-myapp.sh"
          className="w-full px-3 py-1.5 bg-slate-700 border border-slate-600 rounded text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 font-mono"
        />
        <p className="text-xs text-slate-500 mt-1">
          Optional — used when killing apps from the Kill dialog.
        </p>
      </div>

      <div className="flex gap-2 justify-end pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs rounded transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!name.trim() || !displayName.trim() || isPending}
          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-medium rounded transition-colors"
        >
          {isPending ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
}

function TestPanel({ appName, defaultValues }: { appName: string; defaultValues?: string[] }) {
  const [values, setValues] = useState(defaultValues?.join('\n') ?? '');
  const testMut = useTestLauncher();

  const handleTest = () => {
    const vals = values.split('\n').filter((v) => v.trim());
    testMut.mutate({ appName, values: vals });
  };

  return (
    <div className="p-4 border-t border-slate-700 bg-slate-900/50 space-y-2">
      <p className="text-xs font-medium text-slate-400">Test Launcher</p>
      <textarea
        value={values}
        onChange={(e) => setValues(e.target.value)}
        placeholder="Enter test values (one per line)"
        rows={2}
        className="w-full px-3 py-1.5 bg-slate-800 border border-slate-600 rounded text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 font-mono resize-none"
      />
      <button
        onClick={handleTest}
        disabled={testMut.isPending}
        className="px-3 py-1 bg-green-700 hover:bg-green-600 disabled:opacity-50 text-white text-xs rounded transition-colors"
      >
        {testMut.isPending ? 'Running...' : '▶ Run Test'}
      </button>
      {testMut.data && (
        <div
          className={`text-xs p-2 rounded font-mono ${testMut.data.success ? 'bg-green-900/30 text-green-300' : 'bg-red-900/30 text-red-300'}`}
        >
          {testMut.data.success ? (
            <pre className="whitespace-pre-wrap">{testMut.data.output || '(no output — launched successfully)'}</pre>
          ) : (
            <pre className="whitespace-pre-wrap">Error: {testMut.data.error}</pre>
          )}
        </div>
      )}
    </div>
  );
}

function AppCard({
  app,
  sampleValues,
  onUpdate,
  onDelete,
}: {
  app: UnifiedApp;
  sampleValues?: string[];
  onUpdate: (name: string, data: { displayName?: string; openScript?: string; killScript?: string; icon?: string }) => void;
  onDelete: (name: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [showTest, setShowTest] = useState(false);
  const updateMut = useUpdateAppDefinition();
  const createMut = useCreateAppDefinition();

  const handleSave = (data: { name: string; displayName: string; openScript?: string; killScript?: string; icon?: string }) => {
    if (app.dbRecord) {
      const { name: _, ...rest } = data;
      onUpdate(app.name, rest);
    } else {
      createMut.mutate(data, { onSuccess: () => setEditing(false) });
    }
  };

  return (
    <div className="bg-slate-800 rounded-lg overflow-hidden">
      {/* Header row — always visible */}
      <div
        className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-slate-750 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <span className="text-xl shrink-0">{app.dbRecord?.icon ?? app.icon}</span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium text-slate-200">
              {app.dbRecord?.displayName ?? app.displayName}
            </p>
            {app.isBuiltIn && (
              <span className="text-[10px] px-1.5 py-0.5 bg-blue-900/40 text-blue-400 rounded">
                built-in
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">{app.name}</p>
        </div>
        <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => { setShowTest(!showTest); setExpanded(true); }}
            className={`px-2 py-1 text-xs rounded transition-colors ${showTest ? 'text-green-300 bg-green-900/30' : 'text-green-500 hover:bg-slate-700'}`}
            title="Test"
          >
            🧪
          </button>
          <button
            onClick={() => { setEditing(!editing); setExpanded(true); }}
            className={`px-2 py-1 text-xs rounded transition-colors ${editing ? 'text-blue-300 bg-blue-900/30' : 'text-slate-400 hover:bg-slate-700'}`}
            title="Edit"
          >
            ✏️
          </button>
          {!app.isBuiltIn && (
            <button
              onClick={() => {
                if (confirm(`Delete app type "${app.displayName}"?`)) onDelete(app.name);
              }}
              className="px-2 py-1 text-xs text-red-400 hover:bg-slate-700 rounded transition-colors"
              title="Delete"
            >
              🗑️
            </button>
          )}
        </div>
        <span className={`text-slate-500 text-xs transition-transform ${expanded ? 'rotate-90' : ''}`}>▶</span>
      </div>

      {/* Expanded details */}
      {expanded && !editing && !showTest && (
        <div className="px-4 pb-3 space-y-1">
          <p className="text-xs text-slate-400">{app.description}</p>
          {(app.dbRecord?.openScript || app.openScript) && (
            <p className="text-xs text-slate-500 font-mono">Open: {app.dbRecord?.openScript ?? app.openScript}</p>
          )}
          {(app.dbRecord?.killScript || app.killScript) && (
            <p className="text-xs text-slate-500 font-mono">Kill: {app.dbRecord?.killScript ?? app.killScript}</p>
          )}
        </div>
      )}

      {/* Edit form */}
      {editing && (
        <AppDefinitionForm
          initial={{
            name: app.name,
            displayName: app.dbRecord?.displayName ?? app.displayName,
            openScript: app.dbRecord?.openScript ?? app.openScript ?? '',
            killScript: app.dbRecord?.killScript ?? app.killScript ?? '',
            icon: app.dbRecord?.icon ?? app.icon,
          }}
          isBuiltIn={app.isBuiltIn}
          onSave={(data) => {
            handleSave(data);
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
          isPending={updateMut.isPending || createMut.isPending}
        />
      )}

      {/* Test panel */}
      {showTest && <TestPanel appName={app.name} defaultValues={sampleValues} />}
    </div>
  );
}

export function AppTypesView() {
  const { data: appDefs, isLoading } = useAppDefinitions();
  const { data: sampleValues } = useSampleValues();
  const createMut = useCreateAppDefinition();
  const updateMut = useUpdateAppDefinition();
  const deleteMut = useDeleteAppDefinition();
  const [showCreate, setShowCreate] = useState(false);

  // Build unified list: built-in apps + DB overrides + custom apps
  const apps = useMemo<UnifiedApp[]>(() => {
    const dbMap = new Map<string, AppDefinition>();
    for (const d of appDefs ?? []) dbMap.set(d.name, d);

    const result: UnifiedApp[] = BUILTIN_DEFAULTS.map((b) => ({
      ...b,
      isBuiltIn: true,
      dbRecord: dbMap.get(b.name),
    }));

    // Add custom (non-built-in) apps from DB
    for (const d of appDefs ?? []) {
      if (!BUILTIN_NAMES.has(d.name)) {
        result.push({
          name: d.name,
          displayName: d.displayName,
          icon: d.icon ?? '🔧',
          description: d.openScript ? `Custom launcher: ${d.openScript}` : 'Custom app type',
          openScript: d.openScript ?? '',
          killScript: d.killScript ?? '',
          isBuiltIn: false,
          dbRecord: d,
        });
      }
    }

    return result;
  }, [appDefs]);

  const handleUpdate = (name: string, data: { displayName?: string; openScript?: string; killScript?: string; icon?: string }) => {
    updateMut.mutate({ name, data });
  };

  const handleDelete = (name: string) => {
    deleteMut.mutate(name);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <span className="text-3xl">⚙</span>
            App Types
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage launchers for project scopes. Edit built-in apps or add custom ones with shell scripts.
          </p>
        </div>
        {!showCreate && (
          <button
            onClick={() => setShowCreate(true)}
            className="text-xs px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded transition-colors shrink-0"
          >
            + Add App Type
          </button>
        )}
      </div>

      {/* Create new form */}
      {showCreate && (
        <div className="mb-6 bg-slate-800 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-700">
            <p className="text-sm font-medium text-white">New Custom App Type</p>
          </div>
          <AppDefinitionForm
            isBuiltIn={false}
            onSave={(data) => {
              createMut.mutate(data, { onSuccess: () => setShowCreate(false) });
            }}
            onCancel={() => setShowCreate(false)}
            isPending={createMut.isPending}
          />
          {createMut.isError && (
            <p className="px-4 pb-3 text-sm text-red-400">{String(createMut.error)}</p>
          )}
        </div>
      )}

      {/* All apps list */}
      {isLoading ? (
        <p className="text-slate-500 text-sm">Loading...</p>
      ) : (
        <div className="space-y-2">
          {apps.map((app) => (
            <AppCard
              key={app.name}
              app={app}
              sampleValues={sampleValues?.[app.name]}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
