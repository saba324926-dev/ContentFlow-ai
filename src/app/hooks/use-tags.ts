// src/app/hooks/use-tags.ts

import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';

interface Tag {
  id: string;
  name: string;
  color: string | null;
  workspaceId: string;
  createdBy: string;
  createdAt: Date;
  _count: {
    contentTags: number;
  };
}

export function useTags(workspaceId: string) {
  const [tags, setTags] = useState<Tag[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch all tags
  const fetchTags = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/tags?workspaceId=${workspaceId}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch tags');
      }

      const data = await response.json();
      setTags(data.tags || []);
    } catch (error: any) {
      console.error('Failed to fetch tags:', error);
      toast.error('Failed to load tags');
    } finally {
      setIsLoading(false);
    }
  }, [workspaceId]);

  // Create tag
  const createTag = async (tagData: {
    name: string;
    color?: string;
  }) => {
    try {
      const response = await fetch('/api/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...tagData,
          workspaceId,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to create tag');
      }

      const data = await response.json();
      setTags((prev) => [...prev, data.tag]);
      toast.success('Tag created');
      return data.tag;
    } catch (error: any) {
      console.error('Failed to create tag:', error);
      toast.error(error.message);
      throw error;
    }
  };

  // Delete tag
  const deleteTag = async (tagId: string) => {
    if (!confirm('Are you sure you want to delete this tag?')) return;

    try {
      const response = await fetch(`/api/tags/${tagId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete tag');
      }

      setTags((prev) => prev.filter((t) => t.id !== tagId));
      toast.success('Tag deleted');
    } catch (error: any) {
      console.error('Failed to delete tag:', error);
      toast.error(error.message);
      throw error;
    }
  };

  // Get popular tags
  const getPopularTags = useCallback((limit: number = 10) => {
    return [...tags]
      .sort((a, b) => b._count.contentTags - a._count.contentTags)
      .slice(0, limit);
  }, [tags]);

  // Get tag by ID
  const getTagById = useCallback((tagId: string) => {
    return tags.find((t) => t.id === tagId);
  }, [tags]);

  // Load tags on mount
  useEffect(() => {
    if (workspaceId) {
      fetchTags();
    }
  }, [fetchTags, workspaceId]);

  return {
    tags,
    isLoading,
    createTag,
    deleteTag,
    refreshTags: fetchTags,
    getPopularTags,
    getTagById,
  };
}