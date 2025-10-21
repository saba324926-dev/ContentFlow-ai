// src/types/folder.ts

export interface FolderNode {
  id: string;
  name: string;
  description: string | null;
  color: string | null;
  icon: string | null;
  parentId: string | null;
  workspaceId: string;
  createdAt: Date;
  updatedAt: Date;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
  _count: {
    contents: number;
    children: number;
  };
  children: FolderNode[]; // Recursive type - this is the key fix!
}

export interface CreateFolderInput {
  name: string;
  parentId?: string | null;
  description?: string;
  color?: string;
  icon?: string;
}

export interface UpdateFolderInput {
  name?: string;
  description?: string;
  color?: string;
  icon?: string;
  parentId?: string | null;
}