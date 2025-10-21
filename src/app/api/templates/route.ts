// src/app/api/templates/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { TemplateDB } from '@/lib/template-db';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const workspaceId = searchParams.get('workspaceId');
    const category = searchParams.get('category');
    const search = searchParams.get('search');

    let templates;

    if (search) {
      templates = await TemplateDB.search(search, workspaceId || undefined);
    } else if (category) {
      templates = await TemplateDB.getByCategory(category as any, workspaceId || undefined);
    } else {
      templates = await TemplateDB.getAll(workspaceId || undefined);
    }

    return NextResponse.json({ templates });
  } catch (error: any) {
    console.error('Failed to fetch templates:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch templates' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      name,
      description,
      type,
      category,
      prompt,
      systemPrompt,
      variables,
      structure,
      isPublic,
      workspaceId,
    } = body;

    // Validation
    if (!name || !description || !prompt || !category) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const template = await TemplateDB.create({
      name,
      description,
      type: type || 'CUSTOM',
      category,
      prompt,
      systemPrompt,
      variables: variables || [],
      structure,
      isPublic: isPublic || false,
      createdBy: session.user.id,
      workspaceId,
    });

    return NextResponse.json({ template }, { status: 201 });
  } catch (error: any) {
    console.error('Failed to create template:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create template' },
      { status: 500 }
    );
  }
}