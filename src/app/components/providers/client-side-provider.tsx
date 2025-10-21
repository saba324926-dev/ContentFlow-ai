'use client';

import { ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

export function ClientSideProvider({ children }: Props) {
  // Don't wrap with LiveblocksProvider at layout level
  // It will be added per-page where needed (like content editor)
  return <>{children}</>;
}