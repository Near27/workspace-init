import { useState } from 'react';
import type { Project } from '../types';
import { useUpdateProject } from '../hooks';

interface EditProjectDialogProps {
  project: Project;
  onClose: () => void;
}

export function EditProjectDialog({ project, onClose }: EditProjectDialogProps) {
  const [name, setName] = useState(project.name);
  const [icon, setIcon] = useState(project.icon ?? '📁');
  const updateMut = useUpdateProject();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateMut.mutate(
      { slug: project.slug, data: { name: name.trim(), icon: icon || undefined } },
      { onSuccess: () => onClose() },
    );
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-slate-800 rounded-xl shadow-2xl w-full max-w-md mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit}>
          <div className="p-4 border-b border-slate-700">
            <h2 className="text-lg font-semibold text-white">Edit Project</h2>
          </div>

          <div className="p-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-sm text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Slug</label>
              <p className="px-3 py-2 bg-slate-900 border border-slate-700 rounded text-sm text-slate-500">
                {project.slug}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Icon</label>
              <input
                type="text"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className="w-20 px-3 py-2 bg-slate-700 border border-slate-600 rounded text-sm text-center focus:outline-none focus:border-blue-500"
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
              disabled={!name.trim() || updateMut.isPending}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded transition-colors"
            >
              {updateMut.isPending ? 'Saving...' : 'Save'}
            </button>
          </div>

          {updateMut.isError && (
            <p className="px-4 pb-4 text-sm text-red-400">
              {String(updateMut.error)}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
