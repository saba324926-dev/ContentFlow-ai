'use client';

import { useState, useEffect } from 'react';
import { CommentThread } from './comment-thread';
import { CommentForm } from './comment-form';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MessageSquare, CheckCircle2, Loader2, X } from 'lucide-react';
import { useComments } from '@/hooks/use-comments';

interface Props {
  contentId: string;
  currentUserId: string;
  onClose: () => void;
}

export function CommentsSidebar({ contentId, currentUserId, onClose }: Props) {
  const {
    comments,
    isLoading,
    addComment,
    updateComment,
    deleteComment,
    replyToComment,
  } = useComments(contentId);

  const [activeTab, setActiveTab] = useState<'all' | 'open' | 'resolved'>('all');

  const filteredComments = comments.filter((comment) => {
    if (activeTab === 'open') return !comment.isResolved;
    if (activeTab === 'resolved') return comment.isResolved;
    return true;
  });

  const openCount = comments.filter((c) => !c.isResolved).length;
  const resolvedCount = comments.filter((c) => c.isResolved).length;

  return (
    <div className="w-96 border-l bg-white flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5" />
          <h3 className="font-semibold">Comments</h3>
          <span className="text-sm text-muted-foreground">({comments.length})</span>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="flex-1 flex flex-col">
        <TabsList className="w-full grid grid-cols-3 rounded-none border-b">
          <TabsTrigger value="all" className="rounded-none">
            All ({comments.length})
          </TabsTrigger>
          <TabsTrigger value="open" className="rounded-none">
            Open ({openCount})
          </TabsTrigger>
          <TabsTrigger value="resolved" className="rounded-none">
            Resolved ({resolvedCount})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="flex-1 mt-0">
          <ScrollArea className="h-full">
            <div className="p-4 space-y-4">
              {/* Add Comment Form */}
              {activeTab !== 'resolved' && (
                <div className="pb-4 border-b">
                  <CommentForm
                    onSubmit={addComment}
                    placeholder="Add a comment..."
                    submitLabel="Comment"
                  />
                </div>
              )}

              {/* Comments List */}
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : filteredComments.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageSquare className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">
                    {activeTab === 'open' && 'No open comments'}
                    {activeTab === 'resolved' && 'No resolved comments'}
                    {activeTab === 'all' && 'No comments yet'}
                  </p>
                  {activeTab === 'all' && (
                    <p className="text-xs mt-1">Be the first to comment!</p>
                  )}
                </div>
              ) : (
                filteredComments.map((comment) => (
                  <CommentThread
                    key={comment.id}
                    comment={comment}
                    currentUserId={currentUserId}
                    onResolve={updateComment}
                    onDelete={deleteComment}
                    onReply={replyToComment}
                  />
                ))
              )}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}