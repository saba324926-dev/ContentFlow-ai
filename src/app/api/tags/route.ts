// src/app/api/tags/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const workspaceId = searchParams.get('workspaceId');

    if (!workspaceId) {
      return NextResponse.json({ error: 'Workspace ID is required' }, { status: 400 });
    }

    const tags = await prisma.tag.findMany({
      where: { workspaceId },
      include: {
        _count: {
          select: {
            contentTags: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({ tags });
  } catch (error: any) {
    console.error('Failed to fetch tags:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch tags' },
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
    const { name, color, workspaceId } = body;

    if (!name || !workspaceId) {
      return NextResponse.json(
        { error: 'Name and workspace ID are required' },
        { status: 400 }
      );
    }

    // Check for duplicate tag name
    const existing = await prisma.tag.findFirst({
      where: {
        workspaceId,
        name: name.toLowerCase(),
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'A tag with this name already exists' },
        { status: 409 }
      );
    }

    // Generate random color if not provided
    const tagColor = color || `#${Math.floor(Math.random()*16777215).toString(16)}`;

    const tag = await prisma.tag.create({
      data: {
        name: name.toLowerCase(),
        color: tagColor,
        workspaceId,
        createdBy: session.user.id,
      },
      include: {
        _count: {
          select: {
            contentTags: true,
          },
        },
      },
    });

    return NextResponse.json({ tag }, { status: 201 });
  } catch (error: any) {
    console.error('Failed to create tag:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create tag' },
      { status: 500 }
    );
  }
}