/** Stored data types for JSON file storage */

export interface StoredScope {
  id: string;
  appName: string;
  values: string[]; // actual array, not JSON string
  notes: string | null;
  order: number;
}

export interface StoredNote {
  id: string;
  content: string;
  updatedAt: string;
}

export interface StoredFile {
  id: string;
  filename: string;
  storagePath: string;
  mimeType: string | null;
  size: number;
  createdAt: string;
}

export interface StoredProject {
  id: string;
  name: string;
  slug: string;
  archived: boolean;
  icon: string | null;
  order: number;
  createdAt: string;
  updatedAt: string;
  scopes: StoredScope[];
  notes: StoredNote[];
  files: StoredFile[];
}

export interface StoredAppDefinition {
  id: string;
  name: string;
  displayName: string;
  openScript: string | null;
  killScript: string | null;
  icon: string | null;
  platform: string;
}
