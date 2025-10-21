'use client';

import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { X, FolderInput, Tag, Trash2, Star, StarOff } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface Folder {
  id: string;
  name: string;
  icon: string | null;
}

interface Tag {
  id: string;
  name: string;
  color: string | null;
}

interface Props {
  selectedCount: number;
  selectedIds: string[];
  folders: Folder[];
  tags: Tag[];
  onClearSelection: () => void;
  onBulkAction: (action: string, data?: any) => Promise<void>;
}

export function BulkActionsBar({
  selectedCount,
  selectedIds,
  folders,
  tags,
  onClearSelection,
  onBulkAction,
}: Props) {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleMoveToFolder = async (folderId: string) => {
    try {
      setIsProcessing(true);
      await onBulkAction('move', { folderId: folderId === 'root' ? null : folderId });
      toast.success(`Moved ${selectedCount} items`);
      onClearSelection();
    } catch (error) {
      toast.error('Failed to move items');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAddTags = async (tagId: string) => {
    try {
      setIsProcessing(true);
      await onBulkAction('addTags', { tagIds: [tagId] });
      toast.success(`Tagged ${selectedCount} items`);
    } catch (error) {
      toast.error('Failed to tag items');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFavorite = async () => {
    try {
      setIsProcessing(true);
      await onBulkAction('favorite');
      toast.success(`Added ${selectedCount} items to favorites`);
      onClearSelection();
    } catch (error) {
      toast.error('Failed to favorite items');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUnfavorite = async () => {
    try {
      setIsProcessing(true);
      await onBulkAction('unfavorite');
      toast.success(`Removed ${selectedCount} items from favorites`);
      onClearSelection();
    } catch (error) {
      toast.error('Failed to unfavorite items');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Delete ${selectedCount} items? This cannot be undone.`)) return;

    try {
      setIsProcessing(true);
      await onBulkAction('delete');
      toast.success(`Deleted ${selectedCount} items`);
      onClearSelection();
    } catch (error) {
      toast.error('Failed to delete items');
    } finally {
      setIsProcessing(false);
    }
  };

  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
      <div className="bg-primary text-primary-foreground rounded-lg shadow-lg border px-4 py-3 flex items-center gap-3">
        {/* Selected Count */}
        <div className="flex items-center gap-2">
          <span className="font-medium">{selectedCount} selected</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearSelection}
            className="h-6 w-6 p-0 text-primary-foreground hover:bg-primary-foreground/20"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="h-6 w-px bg-primary-foreground/30" />

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Move to Folder */}
          <Select onValueChange={handleMoveToFolder} disabled={isProcessing}>
            <SelectTrigger className="h-8 w-[140px] bg-primary-foreground/10 border-primary-foreground/30 text-primary-foreground">
              <FolderInput className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Move to..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="root">
                <div className="flex items-center gap-2">
                  📁 All Content
                </div>
              </SelectItem>
              {folders.map((folder) => (
                <SelectItem key={folder.id} value={folder.id}>
                  <div className="flex items-center gap-2">
                    {folder.icon || '📁'} {folder.name}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Add Tag */}
          <Select onValueChange={handleAddTags} disabled={isProcessing}>
            <SelectTrigger className="h-8 w-[120px] bg-primary-foreground/10 border-primary-foreground/30 text-primary-foreground">
              <Tag className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Add tag..." />
            </SelectTrigger>
            <SelectContent>
              {tags.map((tag) => (
                <SelectItem key={tag.id} value={tag.id}>
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: tag.color || '#gray' }}
                    />
                    {tag.name}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Favorite */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleFavorite}
            disabled={isProcessing}
            className="h-8 text-primary-foreground hover:bg-primary-foreground/20"
          >
            <Star className="h-4 w-4 mr-1" />
            Favorite
          </Button>

          {/* Unfavorite */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleUnfavorite}
            disabled={isProcessing}
            className="h-8 text-primary-foreground hover:bg-primary-foreground/20"
          >
            <StarOff className="h-4 w-4 mr-1" />
            Unfavorite
          </Button>

          {/* Delete */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            disabled={isProcessing}
            className="h-8 text-primary-foreground hover:bg-destructive"
          >
            <Trash2 className="h-4 w-4 mr-1" />
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
}