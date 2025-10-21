// src/app/hooks/use-content-filters.ts

import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Content, ContentFilters } from '@/types/content';

export function useContentFilters(workspaceId: string) {
  const [contents, setContents] = useState<Content[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState<ContentFilters>({
    query: '',
    folderId: null,
    status: null,
    type: null,
    tagIds: [],
    isFavorite: false,
    userId: null,
  });

  // Search/filter content
  const searchContent = useCallback(async (filterOverrides?: Partial<ContentFilters>) => {
    const activeFilters = { ...filters, ...filterOverrides };
    
    try {
      setIsLoading(true);

      // Build query string
      const params = new URLSearchParams();
      params.append('workspaceId', workspaceId);
      
      if (activeFilters.query) params.append('query', activeFilters.query);
      if (activeFilters.folderId !== null) params.append('folderId', activeFilters.folderId);
      if (activeFilters.status) params.append('status', activeFilters.status);
      if (activeFilters.type) params.append('type', activeFilters.type);
      if (activeFilters.tagIds.length > 0) params.append('tagIds', activeFilters.tagIds.join(','));
      if (activeFilters.isFavorite) params.append('isFavorite', 'true');
      if (activeFilters.userId) params.append('userId', activeFilters.userId);

      const response = await fetch(`/api/content/search?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error('Failed to search content');
      }

      const data = await response.json();
      setContents(data.contents || []);
    } catch (error: any) {
      console.error('Search failed:', error);
      toast.error('Failed to search content');
    } finally {
      setIsLoading(false);
    }
  }, [workspaceId, filters]);

  // Update filters
  const updateFilters = useCallback((newFilters: Partial<ContentFilters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  }, []);

  // Clear all filters
  const clearFilters = useCallback(() => {
    setFilters({
      query: '',
      folderId: null,
      status: null,
      type: null,
      tagIds: [],
      isFavorite: false,
      userId: null,
    });
  }, []);

  // Toggle favorite filter
  const toggleFavoriteFilter = useCallback(() => {
    setFilters((prev) => ({ ...prev, isFavorite: !prev.isFavorite }));
  }, []);

  // Add tag to filter
  const addTagFilter = useCallback((tagId: string) => {
    setFilters((prev) => ({
      ...prev,
      tagIds: [...prev.tagIds, tagId],
    }));
  }, []);

  // Remove tag from filter
  const removeTagFilter = useCallback((tagId: string) => {
    setFilters((prev) => ({
      ...prev,
      tagIds: prev.tagIds.filter((id) => id !== tagId),
    }));
  }, []);

  // Check if filters are active
  const hasActiveFilters = useCallback(() => {
    return (
      filters.query !== '' ||
      filters.folderId !== null ||
      filters.status !== null ||
      filters.type !== null ||
      filters.tagIds.length > 0 ||
      filters.isFavorite ||
      filters.userId !== null
    );
  }, [filters]);

  // Get filter summary
  const getFilterSummary = useCallback(() => {
    const active: string[] = [];
    
    if (filters.query) active.push(`Search: "${filters.query}"`);
    if (filters.status) active.push(`Status: ${filters.status}`);
    if (filters.type) active.push(`Type: ${filters.type}`);
    if (filters.tagIds.length > 0) active.push(`${filters.tagIds.length} tags`);
    if (filters.isFavorite) active.push('Favorites');
    
    return active.join(', ') || 'No filters';
  }, [filters]);

  return {
    contents,
    isLoading,
    filters,
    updateFilters,
    clearFilters,
    searchContent,
    toggleFavoriteFilter,
    addTagFilter,
    removeTagFilter,
    hasActiveFilters,
    getFilterSummary,
  };
}