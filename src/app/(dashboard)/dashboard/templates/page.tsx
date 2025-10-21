// src/app/(dashboard)/dashboard/templates/page.tsx

import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import TemplateLibrary from '@/components/templates/TemplateLibrary';

export default async function TemplatesPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    redirect('/login');
  }

  // Get user's workspaces through workspace members
  const workspaceMember = await prisma.workspaceMember.findFirst({
    where: { 
      userId: session.user.id,
      role: { in: ['OWNER', 'ADMIN', 'MEMBER'] }
    },
    include: { 
      workspace: true 
    },
    orderBy: {
      createdAt: 'asc' // Get the first workspace they joined
    }
  });

  if (!workspaceMember?.workspace) {
    redirect('/onboarding');
  }

  return (
    <div className="container mx-auto p-6">
      <TemplateLibrary workspaceId={workspaceMember.workspace.id} />
    </div>
  );
}