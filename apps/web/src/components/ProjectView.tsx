import { useState, useCallback, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Project } from '../types';
import { useUpdateNotes, useArchiveProject, useUpdateProject, useAvailableApps, useDeleteProject } from '../hooks';
import { ScopeList } from './ScopeList';
import { EditProjectDialog } from './EditProjectDialog';
import { ScopeEditor } from './ScopeEditor';

interface ProjectViewProps {
  project: Project;
}

export function ProjectView({ project }: ProjectViewProps) {
  const note = project.notes[0];
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(note?.content ?? '');
  const updateNotes = useUpdateNotes(project.slug);
  const archiveMut = useArchiveProject();
  const updateProjectMut = useUpdateProject();
  const deleteProjectMut = useDeleteProject();
  const { data: availableApps } = useAvailableApps();
  const [showEdit, setShowEdit] = useState(false);
  const [editScope, setEditScope] = useState<{ appName: string; values: string[]; notes?: string | null; id: string } | null>(null);
  const [showAddScope, setShowAddScope] = useState(false);

  // Reset editing state when switching projects
  useEffect(() => {
    setEditing(false);
    setDraft(note?.content ?? '');
    setShowEdit(false);
    setEditScope(null);
    setShowAddScope(false);
  }, [project.slug, note?.content]);

  const handleEdit = useCallback(() => {
    setDraft(note?.content ?? '');
    setEditing(true);
  }, [note]);

  const handleSave = useCallback(() => {
    updateNotes.mutate(draft, {
      onSuccess: () => setEditing(false),
    });
  }, [draft, updateNotes]);

  const handleCancel = useCallback(() => {
    setEditing(false);
    setDraft(note?.content ?? '');
  }, [note]);

  const handleArchive = useCallback(() => {
    archiveMut.mutate({ slug: project.slug, archived: !project.archived });
  }, [project.slug, project.archived, archiveMut]);

  const handleDeleteProject = useCallback(() => {
    if (confirm(`Delete "${project.name}"? This cannot be undone.`)) {
      deleteProjectMut.mutate(project.slug);
    }
  }, [project.slug, project.name, deleteProjectMut]);

  const handleAddScope = useCallback(
    (scope: { appName: string; values: string[]; notes?: string }) => {
      const newScopes = [
        ...project.scopes.map((s) => ({
          appName: s.appName,
          values: JSON.parse(s.values) as string[],
          notes: s.notes ?? undefined,
          order: s.order,
        })),
        { ...scope, order: project.scopes.length },
      ];
      updateProjectMut.mutate({ slug: project.slug, data: { scopes: newScopes } });
      setShowAddScope(false);
    },
    [project, updateProjectMut],
  );

  const handleEditScope = useCallback(
    (updated: { appName: string; values: string[]; notes?: string }) => {
      if (!editScope) return;
      const newScopes = project.scopes.map((s) => ({
        appName: s.id === editScope.id ? updated.appName : s.appName,
        values: s.id === editScope.id ? updated.values : (JSON.parse(s.values) as string[]),
        notes: s.id === editScope.id ? (updated.notes ?? undefined) : (s.notes ?? undefined),
        order: s.order,
      }));
      updateProjectMut.mutate({ slug: project.slug, data: { scopes: newScopes } });
      setEditScope(null);
    },
    [editScope, project, updateProjectMut],
  );

  const handleDeleteScope = useCallback(
    (scopeId: string) => {
      if (!confirm('Remove this scope?')) return;
      const newScopes = project.scopes
        .filter((s) => s.id !== scopeId)
        .map((s, i) => ({
          appName: s.appName,
          values: JSON.parse(s.values) as string[],
          notes: s.notes ?? undefined,
          order: i,
        }));
      updateProjectMut.mutate({ slug: project.slug, data: { scopes: newScopes } });
    },
    [project, updateProjectMut],
  );

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Project header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <span className="text-3xl">{project.icon ?? '📁'}</span>
            {project.name}
            {project.archived && (
              <span className="text-xs bg-yellow-600/30 text-yellow-400 px-2 py-0.5 rounded">
                Archived
              </span>
            )}
          </h1>
          <div className="flex items-center gap-1">
            <button
              onClick={handleArchive}
              className="p-2 text-slate-400 hover:text-yellow-400 hover:bg-slate-800 rounded transition-colors"
              title={project.archived ? 'Unarchive project' : 'Archive project'}
            >
              {project.archived ? '📥' : '📦'}
            </button>
            <button
              onClick={() => setShowEdit(true)}
              className="p-2 text-slate-400 hover:text-blue-400 hover:bg-slate-800 rounded transition-colors"
              title="Edit project"
            >
              ✏️
            </button>
            <button
              onClick={handleDeleteProject}
              className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded transition-colors"
              title="Delete project"
            >
              🗑️
            </button>
          </div>
        </div>
        <p className="text-slate-400 text-sm mt-1">
          {project.scopes.length} app{project.scopes.length !== 1 ? 's' : ''} configured
          {project._count.files > 0 && ` · ${project._count.files} file${project._count.files !== 1 ? 's' : ''}`}
        </p>
      </div>

      {/* Scopes */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-slate-200">App Scopes</h2>
          <button
            onClick={() => setShowAddScope(true)}
            className="text-xs px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded transition-colors"
          >
            + Add Scope
          </button>
        </div>
        <ScopeList
          scopes={project.scopes}
          onEdit={(scope) => {
            let values: string[] = [];
            try { values = JSON.parse(scope.values); } catch { values = [scope.values]; }
            setEditScope({ appName: scope.appName, values, notes: scope.notes, id: scope.id });
          }}
          onDelete={(scope) => handleDeleteScope(scope.id)}
        />
      </section>

      {/* Notes */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-slate-200">Notes</h2>
          {!editing ? (
            <button
              onClick={handleEdit}
              className="text-xs px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded transition-colors"
            >
              ✏️ Edit
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                disabled={updateNotes.isPending}
                className="text-xs px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded transition-colors disabled:opacity-50"
              >
                {updateNotes.isPending ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={handleCancel}
                className="text-xs px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded transition-colors"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {editing ? (
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="w-full h-80 bg-slate-800 border border-slate-600 rounded-lg p-4 text-sm text-slate-200 font-mono resize-y focus:outline-none focus:border-blue-500"
          />
        ) : note?.content ? (
          <div className="bg-slate-800/50 rounded-lg p-4 markdown-content">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {note.content}
            </ReactMarkdown>
          </div>
        ) : (
          <div className="bg-slate-800/50 rounded-lg p-4 text-slate-500 text-sm">
            No notes yet. Click Edit to add notes.
          </div>
        )}
      </section>

      {showEdit && (
        <EditProjectDialog project={project} onClose={() => setShowEdit(false)} />
      )}

      {showAddScope && availableApps && (
        <ScopeEditor
          availableApps={availableApps}
          onSave={handleAddScope}
          onClose={() => setShowAddScope(false)}
        />
      )}

      {editScope && availableApps && (
        <ScopeEditor
          availableApps={availableApps}
          initial={editScope}
          onSave={handleEditScope}
          onClose={() => setEditScope(null)}
        />
      )}
    </div>
  );
}
