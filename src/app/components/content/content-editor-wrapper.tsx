// src/components/content/content-editor-wrapper.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  Users, 
  Lock, 
  Unlock, 
  Save,
  MessageSquare,
  History,
  Settings,
  MoreVertical
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import toast from 'react-hot-toast';

interface ContentEditorWrapperProps {
  contentId: string;
  initialContent: string;
  initialTitle: string;
  workspaceId: string;
  currentUserId: string;
  isLocked: boolean;
  lockedBy: string | null;
}

export function ContentEditorWrapper({
  contentId,
  initialContent,
  initialTitle,
  workspaceId,
  currentUserId,
  isLocked: initialIsLocked,
  lockedBy: initialLockedBy,
}: ContentEditorWrapperProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [isLocked, setIsLocked] = useState(initialIsLocked);
  const [lockedBy, setLockedBy] = useState(initialLockedBy);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [activeUsers, setActiveUsers] = useState<any[]>([]);

  // Auto-save functionality
  useEffect(() => {
    const timer = setTimeout(() => {
      handleSave();
    }, 2000); // Auto-save after 2 seconds of inactivity

    return () => clearTimeout(timer);
  }, [title, content]);

  const handleSave = async () => {
    try {
      setIsSaving(true);
      const response = await fetch(`/api/content/${contentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content }),
      });

      if (response.ok) {
        setLastSaved(new Date());
      }
    } catch (error) {
      console.error('Failed to save:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLockToggle = async () => {
    try {
      const response = await fetch(`/api/content/${contentId}/lock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lock: !isLocked }),
      });

      if (response.ok) {
        setIsLocked(!isLocked);
        toast.success(isLocked ? 'Content unlocked' : 'Content locked');
      }
    } catch (error) {
      toast.error('Failed to toggle lock');
    }
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header */}
      <div className="border-b bg-white sticky top-0 z-10">
        <div className="flex items-center justify-between px-4 py-3">
          {/* Left Section - Back Button & Title */}
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push('/dashboard/content')}
              className="flex-shrink-0"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Library
            </Button>

            <Separator orientation="vertical" className="h-6" />

            <div className="flex-1 min-w-0">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-lg font-semibold bg-transparent border-none outline-none focus:ring-0 w-full"
                placeholder="Untitled"
              />
            </div>
          </div>

          {/* Center Section - Status Indicators */}
          <div className="flex items-center gap-3 px-4">
            {/* Lock Status */}
            {isLocked && (
              <Badge variant="outline" className="gap-1">
                <Lock className="h-3 w-3" />
                Locked
              </Badge>
            )}

            {/* Save Status */}
            {isSaving ? (
              <span className="text-sm text-muted-foreground flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-yellow-500 animate-pulse" />
                Saving...
              </span>
            ) : lastSaved ? (
              <span className="text-sm text-muted-foreground flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-500" />
                Saved {lastSaved.toLocaleTimeString()}
              </span>
            ) : null}

            {/* Active Users */}
            {activeUsers.length > 0 && (
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <div className="flex -space-x-2">
                  {activeUsers.slice(0, 3).map((user, i) => (
                    <div
                      key={i}
                      className="h-6 w-6 rounded-full bg-primary/10 border-2 border-white flex items-center justify-center text-xs font-medium"
                      title={user.name}
                    >
                      {user.name?.[0]?.toUpperCase() || '?'}
                    </div>
                  ))}
                  {activeUsers.length > 3 && (
                    <div className="h-6 w-6 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-xs">
                      +{activeUsers.length - 3}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Section - Actions */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleLockToggle}
              disabled={isLocked && lockedBy !== currentUserId}
            >
              {isLocked ? (
                <>
                  <Unlock className="h-4 w-4 mr-2" />
                  Unlock
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4 mr-2" />
                  Lock
                </>
              )}
            </Button>

            <Button
              variant="default"
              size="sm"
              onClick={handleSave}
              disabled={isSaving}
            >
              <Save className="h-4 w-4 mr-2" />
              {isSaving ? 'Saving...' : 'Save'}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => {/* Open comments */}}>
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Comments
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => {/* Open version history */}}>
                  <History className="h-4 w-4 mr-2" />
                  Version History
                </DropdownMenuItem>
                {/* Use div instead of DropdownMenuSeparator */}
                <div className="px-2 py-1.5">
                  <Separator />
                </div>
                <DropdownMenuItem onClick={() => {/* Open settings */}}>
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Breadcrumb */}
        <div className="px-4 py-2 bg-gray-50 border-t text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <span>Content Library</span>
            <span>/</span>
            <span className="font-medium text-foreground">{title || 'Untitled'}</span>
          </div>
        </div>
      </div>

      {/* Editor Content */}
      <div className="flex-1 overflow-auto">
        {/* Your existing editor component here */}
        <div className="max-w-4xl mx-auto py-8 px-4">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full min-h-screen border-none outline-none resize-none text-base leading-relaxed"
            placeholder="Start writing..."
          />
        </div>
      </div>
    </div>
  );
}