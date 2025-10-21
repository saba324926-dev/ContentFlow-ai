// src/app/api/content/search/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const workspaceId = searchParams.get('workspaceId');
    const query = searchParams.get('query');
    const folderId = searchParams.get('folderId');
    const status = searchParams.get('status');
    const type = searchParams.get('type');
    const tagIds = searchParams.get('tagIds')?.split(',').filter(Boolean);
    const isFavorite = searchParams.get('isFavorite');
    const userId = searchParams.get('userId');

    if (!workspaceId) {
      return NextResponse.json({ error: 'Workspace ID is required' }, { status: 400 });
    }

    const where: Prisma.ContentWhereInput = {
      workspaceId,
    };

    // Full-text search
    if (query) {
      where.OR = [
        { title: { contains: query, mode: 'insensitive' } },
        { content: { contains: query, mode: 'insensitive' } },
      ];
    }

    // Folder filter
    if (folderId) {
      where.folderId = folderId === 'null' ? null : folderId;
    }

    // Status filter
    if (status) {
      where.status = status as any;
    }

    // Type filter
    if (type) {
      where.type = type as any;
    }

    // Favorite filter
    if (isFavorite === 'true') {
      where.isFavorite = true;
    }

    // Author filter
    if (userId) {
      where.userId = userId;
    }

    // Tag filter
    if (tagIds && tagIds.length > 0) {
      where.tags = {
        some: {
          tagId: { in: tagIds },
        },
      };
    }

    const contents = await prisma.content.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        folder: {
          select: {
            id: true,
            name: true,
            color: true,
            icon: true,
          },
        },
        tags: {
          include: {
            tag: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json({ contents });
  } catch (error: any) {
    console.error('Search failed:', error);
    return NextResponse.json(
      { error: error.message || 'Search failed' },
      { status: 500 }
    );
  }
}