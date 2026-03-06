import { useState, useCallback, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { ProjectView } from './components/ProjectView';
import { LaunchDialog } from './components/LaunchDialog';
import { KillDialog } from './components/KillDialog';
import { CreateProjectDialog } from './components/CreateProjectDialog';
import { AppTypesView } from './components/AppTypesView';
import { useProjects } from './hooks';

function getSlugFromUrl(): string | null {
  return new URLSearchParams(window.location.search).get('project');
}

function setSlugInUrl(slug: string | null) {
  const url = new URL(window.location.href);
  if (slug) {
    url.searchParams.set('project', slug);
  } else {
    url.searchParams.delete('project');
  }
  window.history.replaceState(null, '', url.toString());
}

export function App() {
  const { data: projects, isLoading, error } = useProjects();
  const [selectedSlug, setSelectedSlug] = useState<string | null>(getSlugFromUrl);
  const [showLaunch, setShowLaunch] = useState(false);
  const [showKill, setShowKill] = useState(false);
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [view, setView] = useState<'projects' | 'app-types'>('projects');

  const selectedProject = projects?.find((p) => p.slug === selectedSlug) ?? null;

  const handleSelect = useCallback((slug: string) => {
    setSelectedSlug(slug);
    setSlugInUrl(slug);
    setView('projects');
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      // Escape closes modals
      if (e.key === 'Escape') {
        setShowLaunch(false);
        setShowKill(false);
        return;
      }
      // Don't capture shortcuts when typing in inputs
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      // Cmd+L or Ctrl+L = Launch
      if ((e.metaKey || e.ctrlKey) && e.key === 'l') {
        e.preventDefault();
        if (selectedProject) setShowLaunch(true);
      }
      // Cmd+K or Ctrl+K = Kill
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowKill(true);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        projects={projects ?? []}
        isLoading={isLoading}
        selectedSlug={selectedSlug}
        onSelect={handleSelect}
        onLaunch={() => setShowLaunch(true)}
        onKill={() => setShowKill(true)}
        onAddProject={() => setShowCreateProject(true)}
        onSettings={() => setView(view === 'app-types' ? 'projects' : 'app-types')}
        isSettingsActive={view === 'app-types'}
      />

      <main className="flex-1 overflow-y-auto">
        {view === 'app-types' ? (
          <AppTypesView />
        ) : error ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-red-400">Failed to load projects: {String(error)}</p>
          </div>
        ) : !selectedProject ? (
          <div className="flex items-center justify-center h-full text-slate-500">
            <div className="text-center">
              <p className="text-4xl mb-2">⌘</p>
              <p>Select a project to get started</p>
              <p className="text-xs mt-2 text-slate-600">
                ⌘L to launch · ⌘K to kill
              </p>
            </div>
          </div>
        ) : (
          <ProjectView project={selectedProject} />
        )}
      </main>

      {showLaunch && selectedProject && (
        <LaunchDialog
          project={selectedProject}
          onClose={() => setShowLaunch(false)}
        />
      )}

      {showKill && (
        <KillDialog onClose={() => setShowKill(false)} />
      )}

      {showCreateProject && (
        <CreateProjectDialog
          onClose={() => setShowCreateProject(false)}
          onCreated={(slug) => handleSelect(slug)}
        />
      )}
    </div>
  );
}
