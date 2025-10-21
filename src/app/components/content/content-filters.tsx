'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { X, Star } from 'lucide-react';

interface Tag {
  id: string;
  name: string;
  color: string | null;
  _count: {
    contentTags: number;
  };
}

interface Filters {
  status: string | null;
  type: string | null;
  tagIds: string[];
  isFavorite: boolean;
}

interface Props {
  filters: Filters;
  tags: Tag[];
  onUpdateFilters: (filters: Partial<Filters>) => void;
  onClearFilters: () => void;
  statusOptions: string[];
  typeOptions: string[];
}

export function ContentFilters({
  filters,
  tags,
  onUpdateFilters,
  onClearFilters,
  statusOptions,
  typeOptions,
}: Props) {
  const handleStatusChange = (status: string) => {
    onUpdateFilters({ status: filters.status === status ? null : status });
  };

  const handleTypeChange = (type: string) => {
    onUpdateFilters({ type: filters.type === type ? null : type });
  };

  const handleTagToggle = (tagId: string) => {
    const newTagIds = filters.tagIds.includes(tagId)
      ? filters.tagIds.filter((id) => id !== tagId)
      : [...filters.tagIds, tagId];
    onUpdateFilters({ tagIds: newTagIds });
  };

  const hasActiveFilters =
    filters.status ||
    filters.type ||
    filters.tagIds.length > 0 ||
    filters.isFavorite;

  return (
    <div className="w-64 border-r bg-white flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Filters</h3>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearFilters}
              className="h-7 text-xs"
            >
              <X className="h-3 w-3 mr-1" />
              Clear
            </Button>
          )}
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          {/* Favorites */}
          <div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="favorites"
                checked={filters.isFavorite}
                onCheckedChange={(checked) =>
                  onUpdateFilters({ isFavorite: !!checked })
                }
              />
              <Label
                htmlFor="favorites"
                className="text-sm font-medium cursor-pointer flex items-center gap-1"
              >
                <Star className="h-4 w-4" />
                Favorites
              </Label>
            </div>
          </div>

          <Separator />

          {/* Status Filter */}
          <div>
            <Label className="text-sm font-medium mb-3 block">Status</Label>
            <div className="space-y-2">
              {statusOptions.map((status) => (
                <div key={status} className="flex items-center space-x-2">
                  <Checkbox
                    id={`status-${status}`}
                    checked={filters.status === status}
                    onCheckedChange={() => handleStatusChange(status)}
                  />
                  <Label
                    htmlFor={`status-${status}`}
                    className="text-sm cursor-pointer flex-1"
                  >
                    {status}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Content Type Filter */}
          <div>
            <Label className="text-sm font-medium mb-3 block">Content Type</Label>
            <div className="space-y-2">
              {typeOptions.map((type) => (
                <div key={type} className="flex items-center space-x-2">
                  <Checkbox
                    id={`type-${type}`}
                    checked={filters.type === type}
                    onCheckedChange={() => handleTypeChange(type)}
                  />
                  <Label
                    htmlFor={`type-${type}`}
                    className="text-sm cursor-pointer flex-1"
                  >
                    {type.replace(/_/g, ' ')}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Tags Filter */}
          <div>
            <Label className="text-sm font-medium mb-3 block">Tags</Label>
            {tags.length > 0 ? (
              <div className="space-y-2">
                {tags.map((tag) => (
                  <div key={tag.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`tag-${tag.id}`}
                      checked={filters.tagIds.includes(tag.id)}
                      onCheckedChange={() => handleTagToggle(tag.id)}
                    />
                    <Label
                      htmlFor={`tag-${tag.id}`}
                      className="text-sm cursor-pointer flex items-center gap-2 flex-1"
                    >
                      <Badge
                        variant="outline"
                        className="text-xs"
                        style={{
                          borderColor: tag.color || undefined,
                          color: tag.color || undefined,
                        }}
                      >
                        {tag.name}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        ({tag._count.contentTags})
                      </span>
                    </Label>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No tags yet</p>
            )}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}