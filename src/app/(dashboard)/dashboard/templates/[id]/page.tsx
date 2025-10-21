// src/app/(dashboard)/dashboard/templates/[id]/page.tsx

import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { TemplateDB } from '@/lib/template-db';
import { prisma } from '@/lib/prisma';
import TemplateEditor from '@/components/templates/TemplateEditor';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface PageProps {
  params: {
    id: string;
  };
}

export default async function TemplateDetailPage({ params }: PageProps) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    redirect('/login');
  }

  const template = await TemplateDB.getById(params.id);

  if (!template) {
    redirect('/dashboard/templates');
  }

  // Check permissions
  const canEdit = template.createdBy === session.user.id || template.isPublic;

  if (!canEdit) {
    redirect('/dashboard/templates');
  }

  // Get user's workspace
  const workspaceMember = await prisma.workspaceMember.findFirst({
    where: { 
      userId: session.user.id,
      role: { in: ['OWNER', 'ADMIN', 'MEMBER'] }
    },
    include: { 
      workspace: true 
    },
    orderBy: {
      createdAt: 'asc'
    }
  });

  if (!workspaceMember?.workspace) {
    redirect('/onboarding');
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <Link href="/dashboard/templates">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Templates
          </Button>
        </Link>
      </div>

      <TemplateEditor
        template={template}
        workspaceId={workspaceMember.workspace.id}
        canEdit={template.createdBy === session.user.id}
      />
    </div>
  );
}