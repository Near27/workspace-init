import type { Project, AppDefinition } from './types';

const BASE = '/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`${res.status}: ${body}`);
  }
  return res.json();
}

// --- Projects ---

export function fetchProjects(): Promise<Project[]> {
  return request('/projects?includeArchived=true');
}

export function fetchProject(slug: string): Promise<Project> {
  return request(`/projects/${encodeURIComponent(slug)}`);
}

export function updateProject(
  slug: string,
  data: {
    name?: string;
    icon?: string;
    order?: number;
    archived?: boolean;
    scopes?: { appName: string; values: string[]; notes?: string; order?: number }[];
  },
): Promise<Project> {
  return request(`/projects/${encodeURIComponent(slug)}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export function createProject(data: {
  name: string;
  slug: string;
  icon?: string;
  order?: number;
  scopes?: { appName: string; values: string[]; notes?: string; order?: number }[];
  initialNote?: string;
}): Promise<Project> {
  return request('/projects', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function deleteProject(slug: string): Promise<void> {
  return request(`/projects/${encodeURIComponent(slug)}`, {
    method: 'DELETE',
  });
}

export function archiveProject(slug: string, archived: boolean): Promise<Project> {
  return request(`/projects/${encodeURIComponent(slug)}/archive`, {
    method: 'PATCH',
    body: JSON.stringify({ archived }),
  });
}

// --- Notes ---

export function fetchNotes(slug: string): Promise<{ content: string }> {
  return request(`/projects/${encodeURIComponent(slug)}/notes`);
}

export function updateNotes(slug: string, content: string): Promise<{ content: string }> {
  return request(`/projects/${encodeURIComponent(slug)}/notes`, {
    method: 'PUT',
    body: JSON.stringify({ content }),
  });
}

// --- Launcher ---

export interface LaunchResult {
  app: string;
  scopeId?: string;
  status: string;
  error?: string;
}

export function fetchApps(): Promise<string[]> {
  return request('/launcher/apps');
}

export function launchProject(
  projectSlug: string,
  apps?: string[],
  scopeIds?: string[],
): Promise<{ project: string; results: LaunchResult[] }> {
  return request('/launcher/open', {
    method: 'POST',
    body: JSON.stringify({ projectSlug, apps, scopeIds }),
  });
}

export function killApps(
  appNames: string[],
): Promise<{ results: LaunchResult[] }> {
  return request('/launcher/kill', {
    method: 'POST',
    body: JSON.stringify({ apps: appNames }),
  });
}

export function triggerAmphetamine(): Promise<{ status: string }> {
  return request('/launcher/amphetamine', {
    method: 'POST',
  });
}

// --- App Definitions ---

export function fetchAppDefinitions(): Promise<AppDefinition[]> {
  return request('/app-definitions');
}

export function createAppDefinition(data: {
  name: string;
  displayName: string;
  openScript?: string;
  killScript?: string;
  icon?: string;
}): Promise<AppDefinition> {
  return request('/app-definitions', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateAppDefinition(
  name: string,
  data: { displayName?: string; openScript?: string; killScript?: string; icon?: string },
): Promise<AppDefinition> {
  return request(`/app-definitions/${encodeURIComponent(name)}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export function deleteAppDefinition(name: string): Promise<void> {
  return request(`/app-definitions/${encodeURIComponent(name)}`, {
    method: 'DELETE',
  });
}

export function testAppDefinition(
  name: string,
  values: string[],
): Promise<{ success: boolean; output: string; error: string }> {
  return request(`/app-definitions/${encodeURIComponent(name)}/test`, {
    method: 'POST',
    body: JSON.stringify({ values }),
  });
}

export function testLauncher(
  appName: string,
  values: string[],
): Promise<{ success: boolean; output: string; error: string }> {
  return request('/launcher/test', {
    method: 'POST',
    body: JSON.stringify({ appName, values }),
  });
}

export function fetchSampleValues(): Promise<Record<string, string[]>> {
  return request('/launcher/sample-values');
}
