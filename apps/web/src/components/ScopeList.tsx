import type { ProjectScope } from '../types';

const APP_ICONS: Record<string, string> = {
  onenote: '📓',
  vscode: '💻',
  finder: '📂',
  terminal: '🖥️',
  chrome: '🌐',
  safari: '🧭',
  dataspell: '📊',
  postman: '📮',
  applenotes: '📝',
  slack: '💬',
  amphetamine: '☕',
  vpn: '🔒',
  teams: '👥',
  outlook: '📧',
  ghostty: '👻',
  android_studio: '🤖',
};

interface ScopeListProps {
  scopes: ProjectScope[];
  onEdit?: (scope: ProjectScope) => void;
  onDelete?: (scope: ProjectScope) => void;
}

export function ScopeList({ scopes, onEdit, onDelete }: ScopeListProps) {
  if (scopes.length === 0) {
    return (
      <p className="text-slate-500 text-sm">No scopes configured.</p>
    );
  }

  return (
    <div className="grid gap-2">
      {scopes
        .sort((a, b) => a.order - b.order)
        .map((scope) => {
          let values: string[] = [];
          try {
            values = JSON.parse(scope.values);
          } catch {
            values = [scope.values];
          }

          return (
            <div
              key={scope.id}
              className="bg-slate-800 rounded-lg p-3 flex items-start gap-3 group"
            >
              <span className="text-xl mt-0.5">
                {APP_ICONS[scope.appName] ?? '🔧'}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-200 capitalize">
                  {scope.appName}
                </p>
                {values.map((v, i) => (
                  <p key={i} className="text-xs text-slate-400 truncate" title={v}>
                    {v}
                  </p>
                ))}
                {scope.notes && (
                  <p className="text-xs text-slate-500 mt-1 italic">{scope.notes}</p>
                )}
              </div>
              {(onEdit || onDelete) && (
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  {onEdit && (
                    <button
                      onClick={() => onEdit(scope)}
                      className="p-1 text-slate-500 hover:text-blue-400 transition-colors"
                      title="Edit scope"
                    >
                      ✏️
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={() => onDelete(scope)}
                      className="p-1 text-slate-500 hover:text-red-400 transition-colors"
                      title="Remove scope"
                    >
                      ✕
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
    </div>
  );
}
