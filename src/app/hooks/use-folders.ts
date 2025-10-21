// src/app/hooks/use-folders.ts

import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { FolderNode } from '@/types/folder';

interface Folder {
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
}

export function useFolders(workspaceId: string) {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch all folders
  const fetchFolders = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/folders?workspaceId=${workspaceId}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch folders');
      }

      const data = await response.json();
      setFolders(data.folders || []);
    } catch (error: any) {
      console.error('Failed to fetch folders:', error);
      toast.error('Failed to load folders');
    } finally {
      setIsLoading(false);
    }
  }, [workspaceId]);

  // Create folder
  const createFolder = async (folderData: {
    name: string;
    description?: string;
    color?: string;
    icon?: string;
    parentId?: string | null;
  }) => {
    try {
      const response = await fetch('/api/folders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...folderData,
          workspaceId,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to create folder');
      }

      const data = await response.json();
      setFolders((prev) => [...prev, data.folder]);
      toast.success('Folder created');
      return data.folder;
    } catch (error: any) {
      console.error('Failed to create folder:', error);
      toast.error(error.message);
      throw error;
    }
  };

  // Update folder
  const updateFolder = async (folderId: string, updates: {
    name?: string;
    description?: string;
    color?: string;
    icon?: string;
    parentId?: string | null;
  }) => {
    try {
      const response = await fetch(`/api/folders/${folderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update folder');
      }

      const data = await response.json();
      setFolders((prev) =>
        prev.map((f) => (f.id === folderId ? data.folder : f))
      );
      toast.success('Folder updated');
      return data.folder;
    } catch (error: any) {
      console.error('Failed to update folder:', error);
      toast.error(error.message);
      throw error;
    }
  };

  // Delete folder
  const deleteFolder = async (folderId: string) => {
    if (!confirm('Are you sure you want to delete this folder?')) return;

    try {
      const response = await fetch(`/api/folders/${folderId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete folder');
      }

      setFolders((prev) => prev.filter((f) => f.id !== folderId));
      toast.success('Folder deleted');
    } catch (error: any) {
      console.error('Failed to delete folder:', error);
      toast.error(error.message);
      throw error;
    }
  };

  // Build folder tree structure with proper recursive typing
  const getFolderTree = useCallback((): FolderNode[] => {
    const folderMap = new Map<string, FolderNode>();
    const rootFolders: FolderNode[] = [];

    // Initialize all folders with children array
    folders.forEach((folder) => {
      folderMap.set(folder.id, { ...folder, children: [] });
    });

    // Build tree structure
    folders.forEach((folder) => {
      const folderWithChildren = folderMap.get(folder.id)!;
      
      if (folder.parentId) {
        const parent = folderMap.get(folder.parentId);
        if (parent) {
          parent.children.push(folderWithChildren);
        }
      } else {
        rootFolders.push(folderWithChildren);
      }
    });

    return rootFolders;
  }, [folders]);

  // Get folder by ID
  const getFolderById = useCallback((folderId: string) => {
    return folders.find((f) => f.id === folderId);
  }, [folders]);

  // Get folder path (breadcrumb)
  const getFolderPath = useCallback((folderId: string | null): Folder[] => {
    if (!folderId) return [];
    
    const path: Folder[] = [];
    let currentId: string | null = folderId;

    while (currentId) {
      const folder = folders.find((f) => f.id === currentId);
      if (!folder) break;
      
      path.unshift(folder);
      currentId = folder.parentId;
    }

    return path;
  }, [folders]);

  // Load folders on mount
  useEffect(() => {
    if (workspaceId) {
      fetchFolders();
    }
  }, [fetchFolders, workspaceId]);

  return {
    folders,
    isLoading,
    createFolder,
    updateFolder,
    deleteFolder,
    refreshFolders: fetchFolders,
    getFolderTree,
    getFolderById,
    getFolderPath,
  };
}