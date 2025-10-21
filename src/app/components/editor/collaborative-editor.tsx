'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Link from '@tiptap/extension-link';
import Highlight from '@tiptap/extension-highlight';
import { TextStyle } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import { useEffect, useState, useRef } from 'react';
import { useMyPresence, useOthers, useSelf } from '@/lib/liveblocks';
import { EditorToolbar } from '@/components/editor/editor-toolbar';
import { PresenceAvatars } from '@/components/editor/presence-avatars';
import { Loader2 } from 'lucide-react';

interface Props {
  contentId: string;
  initialContent: string;
  onSave: (content: string) => Promise<void>;
  isReadOnly?: boolean;
}

export function CollaborativeEditor({ 
  contentId, 
  initialContent, 
  onSave,
  isReadOnly = false 
}: Props) {
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  
  const [myPresence, updateMyPresence] = useMyPresence();
  const others = useOthers();
  const self = useSelf();

  const autoSaveTimeout = useRef<NodeJS.Timeout | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: 'Start writing your content...',
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-blue-500 underline cursor-pointer',
        },
      }),
      Highlight.configure({
        multicolor: true,
      }),
      TextStyle,
      Color,
    ],
    content: initialContent,
    editable: !isReadOnly,
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-xl focus:outline-none max-w-none p-8 min-h-[500px]',
      },
    },
    onUpdate: ({ editor }) => {
      // Update typing presence
      updateMyPresence({ isTyping: true });
      
      // Auto-save after 2 seconds of inactivity
      if (autoSaveTimeout.current) {
        clearTimeout(autoSaveTimeout.current);
      }
      
      autoSaveTimeout.current = setTimeout(() => {
        handleAutoSave(editor.getHTML());
        updateMyPresence({ isTyping: false });
      }, 2000);
    },
    onSelectionUpdate: ({ editor }) => {
      const { from, to } = editor.state.selection;
      updateMyPresence({ 
        selection: from !== to ? { from, to } : null 
      });
    },
  });

  const handleAutoSave = async (content: string) => {
    try {
      setIsSaving(true);
      await onSave(content);
      setLastSaved(new Date());
    } catch (error) {
      console.error('Auto-save failed:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleManualSave = async () => {
    if (!editor) return;
    await handleAutoSave(editor.getHTML());
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (autoSaveTimeout.current) {
        clearTimeout(autoSaveTimeout.current);
      }
    };
  }, []);

  // Update cursor position for presence
  useEffect(() => {
    if (!editor) return;

    const handleUpdate = () => {
      const { from, to } = editor.state.selection;
      updateMyPresence({ 
        selection: from !== to ? { from, to } : null 
      });
    };

    editor.on('selectionUpdate', handleUpdate);
    return () => {
      editor.off('selectionUpdate', handleUpdate);
    };
  }, [editor, updateMyPresence]);

  if (!editor) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="border rounded-lg bg-white shadow-sm">
      {/* Header with toolbar and presence */}
      <div className="border-b bg-gray-50 p-4">
        <div className="flex items-center justify-between mb-4">
          <PresenceAvatars />
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {isSaving && (
              <span className="flex items-center gap-1">
                <Loader2 className="w-3 h-3 animate-spin" />
                Saving...
              </span>
            )}
            {lastSaved && !isSaving && (
              <span>
                Saved {lastSaved.toLocaleTimeString()}
              </span>
            )}
          </div>
        </div>
        
        {!isReadOnly && <EditorToolbar editor={editor} />}
      </div>

      {/* Editor content */}
      <div className="relative">
        <EditorContent editor={editor} />
        
        {/* Show who's typing */}
        {others.length > 0 && (
          <div className="absolute bottom-4 left-4 flex items-center gap-2">
            {others
              .filter(other => other.presence?.isTyping)
              .map(other => (
                <div
                  key={other.connectionId}
                  className="flex items-center gap-1 text-xs text-muted-foreground bg-white px-2 py-1 rounded-full shadow-sm border"
                >
                  <div
                    className="w-2 h-2 rounded-full animate-pulse"
                    style={{ backgroundColor: other.info?.color }}
                  />
                  <span>{other.info?.name} is typing...</span>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}