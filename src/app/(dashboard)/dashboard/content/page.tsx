// src/app/(dashboard)/dashboard/content/page.tsx

'use client';

import { useState, useEffect } from 'react';
import { ContentList } from '@/components/content/content-list';
import { FolderTree } from '@/components/content/folder-tree';
import { ContentFilters } from '@/components/content/content-filters';
import { BulkActionsBar } from '@/components/content/bulk-actions-bar';
import { SearchBar } from '@/components/content/search-bar';
import { Button } from '@/components/ui/button';
import { Plus, Filter, FolderPlus } from 'lucide-react';
import Link from 'next/link';
import { useFolders } from '@/hooks/use-folders';
import { useTags } from '@/hooks/use-tags';
import { useContentFilters } from '@/hooks/use-content-filters';
import toast from 'react-hot-toast';

export default function ContentPage() {
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Fetch workspace ID
  useEffect(() => {
    const fetchWorkspace = async () => {
      try {
        const response = await fetch('/api/workspaces');
        const data = await response.json();
        if (data.workspaces?.[0]) {
          setWorkspaceId(data.workspaces[0].id);
        }
      } catch (error) {
        console.error('Failed to fetch workspace');
      }
    };
    fetchWorkspace();
  }, []);

  const {
    folders,
    createFolder,
    updateFolder,
    deleteFolder,
    getFolderTree,
    refreshFolders,
  } = useFolders(workspaceId || '');

  const { tags, createTag, refreshTags } = useTags(workspaceId || '');

  const {
    contents,
    isLoading,
    filters,
    updateFilters,
    clearFilters,
    searchContent,
  } = useContentFilters(workspaceId || '');

  // Search content when filters or workspace changes
  useEffect(() => {
    if (workspaceId) {
      searchContent();
    }
  }, [workspaceId, filters, searchContent]);

  const handleBulkAction = async (action: string, data?: any) => {
    try {
      const response = await fetch('/api/content/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          contentIds: selectedIds,
          ...data,
        }),
      });

      if (!response.ok) {
        throw new Error('Bulk action failed');
      }

      await searchContent();
      setSelectedIds([]);
    } catch (error) {
      throw error;
    }
  };

  const statusOptions = ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'];
  const typeOptions = ['BLOG_POST', 'SOCIAL_MEDIA', 'EMAIL', 'VIDEO_SCRIPT', 'PRODUCT_DESCRIPTION'];

  if (!workspaceId) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Folder Sidebar */}
      <div className="w-64 border-r bg-white">
        <FolderTree
          folders={getFolderTree()}
          selectedFolderId={filters.folderId}
          onSelectFolder={(folderId) => {
            updateFilters({ folderId });
            searchContent({ folderId });
          }}
          onCreateFolder={(parentId) => {
            const name = prompt('Folder name:');
            if (name) createFolder({ name, parentId });
          }}
          onEditFolder={(folderId) => {
            const name = prompt('New folder name:');
            if (name) updateFolder(folderId, { name });
          }}
          onDeleteFolder={deleteFolder}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="border-b bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold">Content Library</h1>
              <p className="text-muted-foreground">
                Organize and collaborate on your content
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="w-4 h-4 mr-2" />
                {showFilters ? 'Hide' : 'Show'} Filters
              </Button>
              <Link href="/dashboard/generate">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  New Content
                </Button>
              </Link>
            </div>
          </div>

          {/* Search Bar */}
          <SearchBar
            value={filters.query}
            onChange={(query) => updateFilters({ query })}
            onSearch={() => searchContent()}
          />
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Content List */}
          <div className="flex-1 overflow-auto p-6">
            <ContentList
              contents={contents}
              workspaceId={workspaceId}
              currentUserId="current-user-id" // TODO: Get from session
              allTags={tags}
              onRefresh={() => searchContent()}
            />
          </div>

          {/* Filters Sidebar */}
          {showFilters && (
            <ContentFilters
              filters={filters}
              tags={tags}
              onUpdateFilters={(newFilters) => {
                updateFilters(newFilters);
                searchContent(newFilters);
              }}
              onClearFilters={() => {
                clearFilters();
                searchContent({
                  query: '',
                  folderId: null,
                  status: null,
                  type: null,
                  tagIds: [],
                  isFavorite: false,
                  userId: null,
                });
              }}
              statusOptions={statusOptions}
              typeOptions={typeOptions}
            />
          )}
        </div>
      </div>

      {/* Bulk Actions Bar */}
      <BulkActionsBar
        selectedCount={selectedIds.length}
        selectedIds={selectedIds}
        folders={folders}
        tags={tags}
        onClearSelection={() => setSelectedIds([])}
        onBulkAction={handleBulkAction}
      />
    </div>
  );
}