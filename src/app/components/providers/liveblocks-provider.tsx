'use client';

import { ReactNode } from 'react';
import { RoomProvider } from '@/lib/liveblocks';

interface Props {
  children: ReactNode;
  roomId: string;
}

export function LiveblocksProviderWrapper({ children, roomId }: Props) {
  return (
    <RoomProvider 
      id={roomId}
      initialPresence={{
        cursor: null,
        selection: null,
        isTyping: false,
        currentSection: null,
      }}
    >
      {children}
    </RoomProvider>
  );
}