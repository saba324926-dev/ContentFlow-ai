// src/components/content/content-list.tsx

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  FileText, 
  Plus, 
  Search, 
  MoreVertical,
  Edit,
  Trash2,
  Lock,
  Eye,
  Star,
  Folder,
  Tag as TagIcon,
  MessageSquare,
  Clock
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { Content } from '@/types/content';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Tag {
  id: string;
  name: string;
  color: string | null;
}

interface Props {
  contents: Content[];
  workspaceId: string;
  currentUserId: string;
  allTags: Tag[];
  onRefresh: () => void;
}

export function ContentList({ 
  contents: initialContents, 
  workspaceId, 
  currentUserId,
  allTags,
  onRefresh 
}: Props) {
  const router = useRouter();
  const [contents, setContents] = useState(initialContents);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredContents = contents.filter((content) =>
    content.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = async (contentId: string) => {
    if (!confirm('Are you sure you want to delete this content?')) return;

    try {
      const response = await fetch(`/api/content/${contentId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete content');
      }

      setContents(contents.filter((c) => c.id !== contentId));
      toast.success('Content deleted successfully');
      onRefresh();
    } catch (error) {
      toast.error('Failed to delete content');
    }
  };

  const handleToggleFavorite = async (contentId: string, isFavorite: boolean) => {
    try {
      const response = await fetch(`/api/content/${contentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFavorite: !isFavorite }),
      });

      if (!response.ok) {
        throw new Error('Failed to update favorite status');
      }

      setContents(contents.map((c) => 
        c.id === contentId ? { ...c, isFavorite: !isFavorite } : c
      ));
      toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites');
    } catch (error) {
      toast.error('Failed to update favorite status');
    }
  };

  const handleDuplicate = async (contentId: string) => {
    try {
      const response = await fetch(`/api/content/${contentId}/duplicate`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to duplicate content');
      }

      toast.success('Content duplicated successfully');
      onRefresh();
    } catch (error) {
      toast.error('Failed to duplicate content');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      PROCESSING: 'bg-blue-100 text-blue-800',
      COMPLETED: 'bg-green-100 text-green-800',
      FAILED: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      BLOG_POST: 'bg-purple-100 text-purple-800',
      SOCIAL_MEDIA: 'bg-pink-100 text-pink-800',
      EMAIL: 'bg-blue-100 text-blue-800',
      VIDEO_SCRIPT: 'bg-red-100 text-red-800',
      PRODUCT_DESCRIPTION: 'bg-green-100 text-green-800',
      AD_COPY: 'bg-orange-100 text-orange-800',
      PRESS_RELEASE: 'bg-indigo-100 text-indigo-800',
      SEO_CONTENT: 'bg-teal-100 text-teal-800',
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Content Library</h1>
          <p className="text-muted-foreground">
            Manage and collaborate on your content
          </p>
        </div>
        <Link href="/dashboard/generate">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Create New Content
          </Button>
        </Link>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search content..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Content Grid */}
      {filteredContents.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No content yet</h3>
            <p className="text-muted-foreground text-center mb-4">
              {searchQuery
                ? 'No content matches your search'
                : 'Create your first piece of content to get started'}
            </p>
            {!searchQuery && (
              <Link href="/dashboard/generate">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Content
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredContents.map((content) => (
            <Card key={content.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg truncate flex items-center gap-2">
                      <FileText className="w-4 h-4 flex-shrink-0" />
                      {content.title || 'Untitled'}
                      {content.isFavorite && (
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400 flex-shrink-0" />
                      )}
                    </CardTitle>
                    <CardDescription className="mt-1 flex items-center gap-2">
                      <Clock className="w-3 h-3" />
                      {formatDistanceToNow(new Date(content.updatedAt), {
                        addSuffix: true,
                      })}
                    </CardDescription>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => router.push(`/dashboard/content/${content.id}`)}
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleToggleFavorite(content.id, content.isFavorite)}
                      >
                        <Star className="w-4 h-4 mr-2" />
                        {content.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDuplicate(content.id)}>
                        <FileText className="w-4 h-4 mr-2" />
                        Duplicate
                      </DropdownMenuItem>
                      <div className="px-2 py-1.5">
                        <Separator />
                      </div>
                      <DropdownMenuItem
                        onClick={() => handleDelete(content.id)}
                        className="text-destructive"
                        disabled={content.user.id !== currentUserId}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Preview */}
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {content.content.replace(/<[^>]*>/g, '').substring(0, 150)}...
                </p>

                {/* Badges */}
                <div className="flex flex-wrap gap-2">
                  <Badge className={getTypeColor(content.type)}>
                    {content.type.replace(/_/g, ' ')}
                  </Badge>
                  <Badge className={getStatusColor(content.status)}>
                    {content.status}
                  </Badge>
                  {content.isLocked && (
                    <Badge variant="outline" className="gap-1">
                      <Lock className="w-3 h-3" />
                      Locked
                    </Badge>
                  )}
                </div>

                {/* Folder */}
                {content.folder && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Folder 
                      className="w-4 h-4" 
                      style={{ color: content.folder.color || undefined }}
                    />
                    <span>{content.folder.name}</span>
                  </div>
                )}

                {/* Tags */}
                {content.tags && content.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {content.tags.slice(0, 3).map((contentTag) => (
                      <Badge 
                        key={contentTag.tag.id} 
                        variant="outline" 
                        className="text-xs"
                        style={{ 
                          borderColor: contentTag.tag.color || undefined,
                          color: contentTag.tag.color || undefined
                        }}
                      >
                        <TagIcon className="w-3 h-3 mr-1" />
                        {contentTag.tag.name}
                      </Badge>
                    ))}
                    {content.tags.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{content.tags.length - 3} more
                      </Badge>
                    )}
                  </div>
                )}

                {/* Metadata */}
                <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
                  <div className="flex items-center gap-2">
                    {content.user.image ? (
                      <img
                        src={content.user.image}
                        alt={content.user.name || 'User'}
                        className="w-5 h-5 rounded-full"
                      />
                    ) : (
                      <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center">
                        {content.user.name?.charAt(0) || '?'}
                      </div>
                    )}
                    <span>{content.user.name || 'Unknown'}</span>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {content._count && content._count.comments > 0 && (
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" />
                        {content._count.comments}
                      </span>
                    )}
                    {content.viewCount > 0 && (
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {content.viewCount}
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Link href={`/dashboard/content/${content.id}`} className="flex-1">
                    <Button variant="outline" className="w-full" size="sm">
                      <Edit className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleToggleFavorite(content.id, content.isFavorite)}
                  >
                    <Star 
                      className={`w-4 h-4 ${
                        content.isFavorite 
                          ? 'fill-yellow-400 text-yellow-400' 
                          : ''
                      }`} 
                    />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4 pt-6 border-t">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Content</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{contents.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {contents.filter((c) => c.status === 'COMPLETED').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Favorites</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {contents.filter((c) => c.isFavorite).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Locked</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {contents.filter((c) => c.isLocked).length}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}