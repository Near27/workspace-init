import { useState, useMemo, useRef, useEffect } from 'react';
import type { Project } from '../types';
import { useArchiveProject, useAmphetamine } from '../hooks';

interface SidebarProps {
  projects: Project[];
  isLoading: boolean;
  selectedSlug: string | null;
  onSelect: (slug: string) => void;
  onLaunch: () => void;
  onKill: () => void;
  onAddProject: () => void;
  onSettings: () => void;
  isSettingsActive: boolean;
}

export function Sidebar({
  projects,
  isLoading,
  selectedSlug,
  onSelect,
  onLaunch,
  onKill,
  onAddProject,
  onSettings,
  isSettingsActive,
}: SidebarProps) {
  const [search, setSearch] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const amphetamine = useAmphetamine();
  const archiveMut = useArchiveProject();
  const searchRef = useRef<HTMLInputElement>(null);

  // Focus search on / key
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === '/' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filtered = useMemo(() => {
    return projects
      .filter((p) => showArchived || !p.archived)
      .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => a.order - b.order);
  }, [projects, search, showArchived]);

  return (
    <aside className="w-[280px] flex-shrink-0 bg-slate-900 border-r border-slate-700 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-700">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-lg font-bold text-white">Workspace Init</h1>
          <div className="flex gap-1">
            <button
              onClick={onAddProject}
              className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-700 transition-colors"
              title="New project"
            >
              <span className="text-lg leading-none">+</span>
            </button>
            <button
              onClick={onSettings}
              className={`p-1.5 rounded transition-colors ${isSettingsActive ? 'text-blue-400 bg-slate-700' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}
              title="App Types"
            >
              <span className="text-sm">⚙</span>
            </button>
          </div>
        </div>
        <input
          ref={searchRef}
          type="text"
          placeholder="Search projects... ( / )"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-3 py-1.5 bg-slate-800 border border-slate-600 rounded text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
        />
        <label className="flex items-center gap-2 mt-2 text-xs text-slate-400 cursor-pointer">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
            className="rounded"
          />
          Show archived
        </label>
      </div>

      {/* Project list */}
      <nav className="flex-1 overflow-y-auto py-2">
        {isLoading ? (
          <div className="px-4 py-8 text-center text-slate-500 text-sm">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="px-4 py-8 text-center text-slate-500 text-sm">No projects found</div>
        ) : (
          filtered.map((project) => (
            <button
              key={project.slug}
              onClick={() => onSelect(project.slug)}
              onContextMenu={(e) => {
                e.preventDefault();
                if (confirm(`${project.archived ? 'Unarchive' : 'Archive'} "${project.name}"?`)) {
                  archiveMut.mutate({ slug: project.slug, archived: !project.archived });
                }
              }}
              className={`w-full text-left px-4 py-2.5 text-sm transition-colors flex items-center gap-2 ${
                project.slug === selectedSlug
                  ? 'bg-blue-600/20 text-blue-300 border-r-2 border-blue-400'
                  : 'text-slate-300 hover:bg-slate-800'
              } ${project.archived ? 'opacity-50' : ''}`}
            >
              <span className="text-base">{project.icon ?? '📁'}</span>
              <span className="truncate">{project.name}</span>
              <span className="ml-auto text-xs text-slate-500">{project.scopes.length}</span>
            </button>
          ))
        )}
      </nav>

      {/* Bottom actions */}
      <div className="p-3 border-t border-slate-700 flex gap-2">
        <button
          onClick={onLaunch}
          disabled={!selectedSlug}
          className="flex-1 px-3 py-2 bg-green-600 hover:bg-green-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-medium rounded transition-colors"
          title="Launch selected project (⌘L)"
        >
          ▶ Launch
        </button>
        <button
          onClick={onKill}
          className="flex-1 px-3 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-medium rounded transition-colors"
          title="Kill applications (⌘K)"
        >
          ✕ Kill
        </button>
        <button
          onClick={() => amphetamine.mutate()}
          className="px-3 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-medium rounded transition-colors"
          title="Toggle Amphetamine"
        >
          ☕
        </button>
      </div>
    </aside>
  );
}
