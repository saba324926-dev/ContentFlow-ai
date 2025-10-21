// src/types/content.ts

export interface Content {
  id: string;
  title: string;
  content: string;
  prompt: string;
  type: string;
  status: string;
  isFavorite: boolean;
  isLocked: boolean;
  lockedBy: string | null;
  lockedAt: Date | string | null;
  lastEditedBy: string | null;
  lastEditedAt: Date | string | null;
  folderId: string | null;
  viewCount: number;
  lastViewedAt: Date | string | null;
  tokensUsed: number;
  creditsUsed: number;
  workspaceId: string;
  userId: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  user: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
  };
  folder?: {
    id: string;
    name: string;
    color: string | null;
    icon: string | null;
  } | null;
  tags: Array<{
    tag: {
      id: string;
      name: string;
      color: string | null;
    };
  }>;
  _count?: {
    comments: number;
    versions: number;
  };
}

export interface ContentFilters {
  query: string;
  folderId: string | null;
  status: string | null;
  type: string | null;
  tagIds: string[];
  isFavorite: boolean;
  userId: string | null;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}