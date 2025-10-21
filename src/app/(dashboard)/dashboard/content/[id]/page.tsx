// src/app/(dashboard)/dashboard/content/[id]/page.tsx

import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { ContentEditorWrapper } from '@/app/components/content/content-editor-wrapper';

interface PageProps {
  params: {
    id: string;
  };
}

export default async function ContentDetailPage({ params }: PageProps) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    redirect('/login');
  }

  // Get content
  const content = await prisma.content.findUnique({
    where: { id: params.id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
        },
      },
      workspace: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  if (!content) {
    redirect('/dashboard/content');
  }

  // Check if user has access to this content
  const hasAccess = await prisma.workspaceMember.findFirst({
    where: {
      userId: session.user.id,
      workspaceId: content.workspaceId,
    },
  });

  if (!hasAccess) {
    redirect('/dashboard/content');
  }

  return (
    <div className="h-full">
      <ContentEditorWrapper
        contentId={content.id}
        initialContent={content.content}
        initialTitle={content.title}
        workspaceId={content.workspaceId}
        currentUserId={session.user.id}
        isLocked={content.isLocked || false}
        lockedBy={content.lockedBy || null}
      />
    </div>
  );
}