'use client';

import { useOthers, useSelf } from '@/lib/liveblocks';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Users } from 'lucide-react';

export function PresenceAvatars() {
  const others = useOthers();
  const self = useSelf();

  const allUsers = [
    ...(self ? [{ ...self, connectionId: 'self' }] : []),
    ...others,
  ];

  if (allUsers.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1 text-sm text-muted-foreground">
        <Users className="w-4 h-4" />
        <span>{allUsers.length} {allUsers.length === 1 ? 'person' : 'people'} editing</span>
      </div>
      
      <div className="flex -space-x-2">
        {allUsers.slice(0, 5).map((user) => (
          <TooltipProvider key={user.connectionId}>
            <Tooltip>
              <TooltipTrigger>
                <div className="relative">
                  <Avatar className="w-8 h-8 border-2 border-white ring-2 ring-offset-1" style={{ borderColor: user.info?.color }}>
                    <AvatarImage src={user.info?.avatar} alt={user.info?.name} />
                    <AvatarFallback style={{ backgroundColor: user.info?.color }}>
                      {user.info?.name?.charAt(0).toUpperCase() || '?'}
                    </AvatarFallback>
                  </Avatar>
                  
                  {/* Online indicator */}
                  <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full" />
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <div className="text-xs">
                  <div className="font-semibold">{user.info?.name}</div>
                  {user.connectionId === 'self' && (
                    <div className="text-muted-foreground">(You)</div>
                  )}
                  {user.presence?.isTyping && (
                    <div className="text-green-600">Typing...</div>
                  )}
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ))}
        
        {allUsers.length > 5 && (
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-200 border-2 border-white text-xs font-medium">
            +{allUsers.length - 5}
          </div>
        )}
      </div>
    </div>
  );
}