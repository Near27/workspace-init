import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as api from './api';

export function useProjects() {
  return useQuery({
    queryKey: ['projects'],
    queryFn: api.fetchProjects,
  });
}

export function useProject(slug: string | null) {
  return useQuery({
    queryKey: ['project', slug],
    queryFn: () => api.fetchProject(slug!),
    enabled: !!slug,
  });
}

export function useUpdateNotes(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (content: string) => api.updateNotes(slug, content),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['project', slug] });
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useArchiveProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ slug, archived }: { slug: string; archived: boolean }) =>
      api.archiveProject(slug, archived),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useAvailableApps() {
  return useQuery({
    queryKey: ['apps'],
    queryFn: api.fetchApps,
  });
}

export function useLaunchProject() {
  return useMutation({
    mutationFn: ({
      projectSlug,
      apps,
      scopeIds,
    }: {
      projectSlug: string;
      apps?: string[];
      scopeIds?: string[];
    }) => api.launchProject(projectSlug, apps, scopeIds),
  });
}

export function useKillApps() {
  return useMutation({
    mutationFn: api.killApps,
  });
}

export function useAmphetamine() {
  return useMutation({
    mutationFn: api.triggerAmphetamine,
  });
}

export function useCreateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.createProject,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useDeleteProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.deleteProject,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useUpdateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ slug, data }: { slug: string; data: Parameters<typeof api.updateProject>[1] }) =>
      api.updateProject(slug, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useAppDefinitions() {
  return useQuery({
    queryKey: ['app-definitions'],
    queryFn: api.fetchAppDefinitions,
  });
}

export function useCreateAppDefinition() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.createAppDefinition,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['app-definitions'] });
      qc.invalidateQueries({ queryKey: ['apps'] });
    },
  });
}

export function useUpdateAppDefinition() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ name, data }: { name: string; data: Parameters<typeof api.updateAppDefinition>[1] }) =>
      api.updateAppDefinition(name, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['app-definitions'] });
      qc.invalidateQueries({ queryKey: ['apps'] });
    },
  });
}

export function useDeleteAppDefinition() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.deleteAppDefinition,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['app-definitions'] });
      qc.invalidateQueries({ queryKey: ['apps'] });
    },
  });
}

export function useTestAppDefinition() {
  return useMutation({
    mutationFn: ({ name, values }: { name: string; values: string[] }) =>
      api.testAppDefinition(name, values),
  });
}

export function useTestLauncher() {
  return useMutation({
    mutationFn: ({ appName, values }: { appName: string; values: string[] }) =>
      api.testLauncher(appName, values),
  });
}

export function useSampleValues() {
  return useQuery({
    queryKey: ['sample-values'],
    queryFn: api.fetchSampleValues,
  });
}
