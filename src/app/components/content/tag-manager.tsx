'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X, Plus } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

interface Tag {
  id: string;
  name: string;
  color: string | null;
}

interface Props {
  availableTags: Tag[];
  selectedTags: Tag[];
  onAddTag: (tagName: string) => Promise<void>;
  onRemoveTag: (tagId: string) => Promise<void>;
}

export function TagManager({
  availableTags,
  selectedTags,
  onAddTag,
  onRemoveTag,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTags = availableTags.filter(
    (tag) =>
      !selectedTags.some((selected) => selected.id === tag.id) &&
      tag.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddExistingTag = async (tag: Tag) => {
    await onAddTag(tag.name);
    setSearchQuery('');
  };

  const handleCreateAndAddTag = async () => {
    if (!newTagName.trim()) return;
    
    await onAddTag(newTagName.trim());
    setNewTagName('');
    setSearchQuery('');
    setIsOpen(false);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Selected Tags */}
      {selectedTags.map((tag) => (
        <Badge
          key={tag.id}
          variant="outline"
          className="gap-1"
          style={{
            borderColor: tag.color || undefined,
            color: tag.color || undefined,
          }}
        >
          {tag.name}
          <button
            onClick={() => onRemoveTag(tag.id)}
            className="ml-1 hover:bg-gray-200 rounded-full p-0.5"
          >
            <X className="h-2.5 w-2.5" />
          </button>
        </Badge>
      ))}

      {/* Add Tag Button */}
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="h-6 gap-1">
            <Plus className="h-3 w-3" />
            Add Tag
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-2" align="start">
          <div className="space-y-2">
            {/* Search/Create Input */}
            <div className="flex gap-1">
              <Input
                placeholder="Search or create tag..."
                value={newTagName || searchQuery}
                onChange={(e) => {
                  const value = e.target.value;
                  setNewTagName(value);
                  setSearchQuery(value);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleCreateAndAddTag();
                  }
                }}
                className="h-8 text-sm"
                autoFocus
              />
              {newTagName && (
                <Button
                  size="sm"
                  onClick={handleCreateAndAddTag}
                  className="h-8"
                >
                  <Plus className="h-3 w-3" />
                </Button>
              )}
            </div>

            {/* Existing Tags */}
            <div className="max-h-48 overflow-y-auto space-y-1">
              {filteredTags.length > 0 ? (
                filteredTags.map((tag) => (
                  <button
                    key={tag.id}
                    onClick={() => handleAddExistingTag(tag)}
                    className="w-full text-left px-2 py-1.5 text-sm rounded hover:bg-gray-100 flex items-center gap-2"
                  >
                    <div
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: tag.color || '#gray' }}
                    />
                    <span className="truncate">{tag.name}</span>
                  </button>
                ))
              ) : searchQuery ? (
                <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                  No tags found. Press Enter to create "{searchQuery}"
                </div>
              ) : (
                <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                  Type to search or create tags
                </div>
              )}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}