import { useState, useCallback } from 'react';
import { useCreateProject } from '../hooks';

interface CreateProjectDialogProps {
  onClose: () => void;
  onCreated: (slug: string) => void;
}

function slugify(name: string): string {
  return name
    .trim()
    .replace(/[^a-zA-Z0-9\s_-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function CreateProjectDialog({ onClose, onCreated }: CreateProjectDialogProps) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugManual, setSlugManual] = useState(false);
  const [icon, setIcon] = useState('📁');
  const createMut = useCreateProject();

  const handleNameChange = useCallback(
    (value: string) => {
      setName(value);
      if (!slugManual) setSlug(slugify(value));
    },
    [slugManual],
  );

  const handleSlugChange = useCallback((value: string) => {
    setSlugManual(true);
    setSlug(value);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !slug.trim()) return;
    createMut.mutate(
      { name: name.trim(), slug: slug.trim(), icon: icon || undefined },
      {
        onSuccess: (project) => {
          onCreated(project.slug);
          onClose();
        },
      },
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
            <h2 className="text-lg font-semibold text-white">New Project</h2>
          </div>

          <div className="p-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="My Project"
                autoFocus
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Slug</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => handleSlugChange(e.target.value)}
                placeholder="my-project"
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
              <p className="text-xs text-slate-500 mt-1">Used in URLs. Auto-generated from name.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Icon</label>
              <input
                type="text"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                placeholder="📁"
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
              disabled={!name.trim() || !slug.trim() || createMut.isPending}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded transition-colors"
            >
              {createMut.isPending ? 'Creating...' : 'Create'}
            </button>
          </div>

          {createMut.isError && (
            <p className="px-4 pb-4 text-sm text-red-400">
              {String(createMut.error)}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
