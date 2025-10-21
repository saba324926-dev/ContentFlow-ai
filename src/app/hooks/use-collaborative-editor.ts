// src/hooks/use-collaborative-editor.ts

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

interface UseCollaborativeEditorProps {
  contentId: string;
  initialContent: string;
  initialTitle: string;
}

export function useCollaborativeEditor({
  contentId,
  initialContent,
  initialTitle,
}: UseCollaborativeEditorProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isLocked, setIsLocked] = useState(false);
  const [lockedBy, setLockedBy] = useState<string | null>(null);

  // Auto-save content
  const handleSave = useCallback(async (newContent: string) => {
    try {
      setIsSaving(true);
      
      const response = await fetch(`/api/content/${contentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: newContent,
          title,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save content');
      }

      setContent(newContent);
      setLastSaved(new Date());
      
      // Create a version snapshot every save
      await createVersion(newContent, 'edit');
      
    } catch (error: any) {
      console.error('Save error:', error);
      toast.error('Failed to save changes');
    } finally {
      setIsSaving(false);
    }
  }, [contentId, title]);

  // Create a version snapshot
  const createVersion = async (content: string, changeType: string) => {
    try {
      await fetch(`/api/content/${contentId}/versions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content,
          title,
          changeType,
        }),
      });
    } catch (error) {
      console.error('Failed to create version:', error);
    }
  };

  // Lock document
  const lockDocument = async () => {
    try {
      const response = await fetch(`/api/content/${contentId}/lock`, {
        method: 'POST',
      });

      if (response.ok) {
        setIsLocked(true);
        toast.success('Document locked');
      }
    } catch (error) {
      toast.error('Failed to lock document');
    }
  };

  // Unlock document
  const unlockDocument = async () => {
    try {
      const response = await fetch(`/api/content/${contentId}/lock`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setIsLocked(false);
        toast.success('Document unlocked');
      }
    } catch (error) {
      toast.error('Failed to unlock document');
    }
  };

  // Check lock status on mount
  useEffect(() => {
    const checkLockStatus = async () => {
      try {
        const response = await fetch(`/api/content/${contentId}`);
        if (response.ok) {
          const data = await response.json();
          setIsLocked(data.content.isLocked || false);
          setLockedBy(data.content.lockedBy || null);
        }
      } catch (error) {
        console.error('Failed to check lock status:', error);
      }
    };

    checkLockStatus();
  }, [contentId]);

  return {
    title,
    setTitle,
    content,
    setContent,
    isSaving,
    lastSaved,
    isLocked,
    lockedBy,
    handleSave,
    lockDocument,
    unlockDocument,
    createVersion,
  };
}