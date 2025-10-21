// src/app/api/content/bulk/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { action, contentIds, folderId, tagIds } = body;

    if (!action || !contentIds || !Array.isArray(contentIds) || contentIds.length === 0) {
      return NextResponse.json(
        { error: 'Action and content IDs are required' },
        { status: 400 }
      );
    }

    let result;

    switch (action) {
      case 'move':
        if (folderId === undefined) {
          return NextResponse.json(
            { error: 'Folder ID is required for move action' },
            { status: 400 }
          );
        }

        result = await prisma.content.updateMany({
          where: {
            id: { in: contentIds },
          },
          data: {
            folderId: folderId || null,
          },
        });
        break;

      case 'addTags':
        if (!tagIds || !Array.isArray(tagIds) || tagIds.length === 0) {
          return NextResponse.json(
            { error: 'Tag IDs are required for addTags action' },
            { status: 400 }
          );
        }

        // Create ContentTag entries for each content-tag combination
        const contentTagsToCreate = contentIds.flatMap((contentId) =>
          tagIds.map((tagId) => ({
            contentId,
            tagId,
          }))
        );

        await prisma.contentTag.createMany({
          data: contentTagsToCreate,
          skipDuplicates: true, // Skip if tag already exists on content
        });

        result = { count: contentTagsToCreate.length };
        break;

      case 'removeTags':
        if (!tagIds || !Array.isArray(tagIds) || tagIds.length === 0) {
          return NextResponse.json(
            { error: 'Tag IDs are required for removeTags action' },
            { status: 400 }
          );
        }

        result = await prisma.contentTag.deleteMany({
          where: {
            contentId: { in: contentIds },
            tagId: { in: tagIds },
          },
        });
        break;

      case 'delete':
        result = await prisma.content.deleteMany({
          where: {
            id: { in: contentIds },
          },
        });
        break;

      case 'favorite':
        result = await prisma.content.updateMany({
          where: {
            id: { in: contentIds },
          },
          data: {
            isFavorite: true,
          },
        });
        break;

      case 'unfavorite':
        result = await prisma.content.updateMany({
          where: {
            id: { in: contentIds },
          },
          data: {
            isFavorite: false,
          },
        });
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        );
    }

    return NextResponse.json({ 
      success: true, 
      affected: result.count || contentIds.length 
    });
  } catch (error: any) {
    console.error('Bulk action failed:', error);
    return NextResponse.json(
      { error: error.message || 'Bulk action failed' },
      { status: 500 }
    );
  }
}