export interface ProjectScope {
  id: string;
  projectId: string;
  appName: string;
  values: string; // JSON string of string[]
  notes: string | null;
  order: number;
}

export interface ProjectNote {
  id: string;
  projectId: string;
  content: string;
  updatedAt: string;
}

export interface ProjectFile {
  id: string;
  projectId: string;
  filename: string;
  storagePath: string;
  mimeType: string | null;
  size: number;
  uploadedAt: string;
}

export interface Project {
  id: string;
  name: string;
  slug: string;
  archived: boolean;
  icon: string | null;
  order: number;
  createdAt: string;
  updatedAt: string;
  scopes: ProjectScope[];
  notes: ProjectNote[];
  _count: { files: number };
}

export interface AppDefinition {
  id: string;
  name: string;
  displayName: string;
  openScript: string | null;
  killScript: string | null;
  icon: string | null;
  platform: string;
}
