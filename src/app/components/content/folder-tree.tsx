'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  ChevronRight,
  ChevronDown,
  Folder,
  FolderOpen,
  Plus,
  MoreVertical,
  Edit,
  Trash2,
  FolderPlus,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface FolderNode {
  id: string;
  name: string;
  color: string | null;
  icon: string | null;
  parentId: string | null;
  children: FolderNode[];
  _count: {
    contents: number;
    children: number;
  };
}

interface Props {
  folders: FolderNode[];
  selectedFolderId: string | null;
  onSelectFolder: (folderId: string | null) => void;
  onCreateFolder: (parentId: string | null) => void;
  onEditFolder: (folderId: string) => void;
  onDeleteFolder: (folderId: string) => void;
}

export function FolderTree({
  folders,
  selectedFolderId,
  onSelectFolder,
  onCreateFolder,
  onEditFolder,
  onDeleteFolder,
}: Props) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');

  const toggleFolder = (folderId: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
  };

  const filterFolders = (folders: FolderNode[], query: string): FolderNode[] => {
    if (!query) return folders;

    return folders.filter((folder) => {
      const matchesQuery = folder.name.toLowerCase().includes(query.toLowerCase());
      const hasMatchingChildren = folder.children.length > 0 && 
        filterFolders(folder.children, query).length > 0;
      
      return matchesQuery || hasMatchingChildren;
    });
  };

  const renderFolder = (folder: FolderNode, level: number = 0) => {
    const isExpanded = expandedFolders.has(folder.id);
    const isSelected = selectedFolderId === folder.id;
    const hasChildren = folder.children.length > 0;

    return (
      <div key={folder.id}>
        <div
          className={cn(
            'flex items-center gap-1 py-1.5 px-2 rounded-md hover:bg-gray-100 cursor-pointer group',
            isSelected && 'bg-primary/10 text-primary hover:bg-primary/20',
            'transition-colors'
          )}
          style={{ paddingLeft: `${level * 16 + 8}px` }}
        >
          {/* Expand/Collapse Button */}
          {hasChildren ? (
            <Button
              variant="ghost"
              size="sm"
              className="h-5 w-5 p-0"
              onClick={() => toggleFolder(folder.id)}
            >
              {isExpanded ? (
                <ChevronDown className="h-3 w-3" />
              ) : (
                <ChevronRight className="h-3 w-3" />
              )}
            </Button>
          ) : (
            <div className="w-5" />
          )}

          {/* Folder Icon & Name */}
          <div
            className="flex items-center gap-2 flex-1 min-w-0"
            onClick={() => onSelectFolder(folder.id)}
          >
            {folder.icon ? (
              <span className="text-base">{folder.icon}</span>
            ) : isExpanded ? (
              <FolderOpen className="h-4 w-4 flex-shrink-0" style={{ color: folder.color || undefined }} />
            ) : (
              <Folder className="h-4 w-4 flex-shrink-0" style={{ color: folder.color || undefined }} />
            )}
            <span className="text-sm font-medium truncate">{folder.name}</span>
            <span className="text-xs text-muted-foreground">
              ({folder._count.contents})
            </span>
          </div>

          {/* Actions */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
              >
                <MoreVertical className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onCreateFolder(folder.id)}>
                <FolderPlus className="h-4 w-4 mr-2" />
                New Subfolder
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEditFolder(folder.id)}>
                <Edit className="h-4 w-4 mr-2" />
                Rename
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => onDeleteFolder(folder.id)}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Children */}
        {isExpanded && hasChildren && (
          <div>
            {folder.children.map((child) => renderFolder(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  const filteredFolders = filterFolders(folders, searchQuery);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-3 border-b space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Folders</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onCreateFolder(null)}
            className="h-7"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <Input
          placeholder="Search folders..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="h-8 text-sm"
        />
      </div>

      {/* Folder Tree */}
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-0.5">
          {/* All Content (Root) */}
          <div
            className={cn(
              'flex items-center gap-2 py-1.5 px-2 rounded-md hover:bg-gray-100 cursor-pointer',
              selectedFolderId === null && 'bg-primary/10 text-primary'
            )}
            onClick={() => onSelectFolder(null)}
          >
            <Folder className="h-4 w-4" />
            <span className="text-sm font-medium">All Content</span>
          </div>

          {/* Folders */}
          {filteredFolders.length > 0 ? (
            filteredFolders.map((folder) => renderFolder(folder))
          ) : (
            <div className="text-center py-8 text-sm text-muted-foreground">
              {searchQuery ? 'No folders found' : 'No folders yet'}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}