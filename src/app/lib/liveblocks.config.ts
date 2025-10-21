// src/lib/liveblocks.config.ts

import { createClient } from "@liveblocks/client";
import { createRoomContext } from "@liveblocks/react";

const client = createClient({
  authEndpoint: "/api/liveblocks-auth",
  
  // Throttle updates to improve performance
  throttle: 100,
});

// Presence represents the properties that exist on every user in the Room
// and that will automatically be kept in sync. Accessible through the
// `user.presence` property. Must be JSON-serializable.
type Presence = {
  cursor: { x: number; y: number } | null;
  selection: { from: number; to: number } | null;
  isTyping: boolean;
  currentSection: string | null;
};

// Optionally, Storage represents the shared document that persists in the
// Room, even after all users leave. Fields under Storage typically are
// LiveList, LiveMap, LiveObject instances, for which updates are
// automatically persisted and synced to all connected clients.
type Storage = {
  // We don't use Storage for the editor content since we save to database
  // But you can use it for temporary collaborative features like sticky notes
};

// Optionally, UserMeta represents static/readonly metadata on each user, as
// provided by your own custom auth back end (if used). Useful for data that
// will not change during a session, like a user's name or avatar.
type UserMeta = {
  id: string;
  info: {
    name: string;
    email: string;
    avatar: string;
    color: string; // For cursor color
  };
};

// Optionally, the type of custom events broadcast and listened to in this
// room. Use a union for multiple events. Must be JSON-serializable.
type RoomEvent = {
  type: "NOTIFICATION";
  message: string;
} | {
  type: "COMMENT_ADDED";
  commentId: string;
} | {
  type: "MENTION";
  userId: string;
  message: string;
};

// ThreadMetadata can only contain booleans, strings, and numbers (no objects or arrays)
// Split position object into separate properties to satisfy the constraint
export type ThreadMetadata = {
  resolved: boolean;
  positionFrom?: number;
  positionTo?: number;
  highlightId?: string;
};

// Export the Liveblocks client
export { client };

// Room context hook to use Liveblocks with React
export const {
  suspense: {
    RoomProvider,
    useRoom,
    useMyPresence,
    useUpdateMyPresence,
    useSelf,
    useOthers,
    useOthersMapped,
    useOthersConnectionIds,
    useOther,
    useBroadcastEvent,
    useEventListener,
    useErrorListener,
    useStorage,
    useHistory,
    useUndo,
    useRedo,
    useCanUndo,
    useCanRedo,
    useMutation,
    useStatus,
    useLostConnectionListener,
    useThreads,
    useUser,
    useCreateThread,
    useEditThreadMetadata,
    useCreateComment,
    useEditComment,
    useDeleteComment,
    useAddReaction,
    useRemoveReaction,
  },
} = createRoomContext<Presence, Storage, UserMeta, RoomEvent, ThreadMetadata>(client);

// Helper function to generate random color for user cursor
export function getUserColor(userId: string): string {
  const colors = [
    "#E57373", // Red
    "#F06292", // Pink
    "#BA68C8", // Purple
    "#9575CD", // Deep Purple
    "#7986CB", // Indigo
    "#64B5F6", // Blue
    "#4FC3F7", // Light Blue
    "#4DD0E1", // Cyan
    "#4DB6AC", // Teal
    "#81C784", // Green
    "#AED581", // Light Green
    "#FF8A65", // Deep Orange
    "#FFD54F", // Amber
  ];
  
  // Generate a consistent color based on userId
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  return colors[Math.abs(hash) % colors.length];
}