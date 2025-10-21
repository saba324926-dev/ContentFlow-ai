// src/app/lib/brand-voice-db.ts

import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import type { 
  BrandVoice, 
  BrandVoiceAnalysis, 
  BrandVoiceSample,
  BrandVoiceStats,
  BrandVoiceStatus 
} from '@/types/brand-voice';

export class BrandVoiceDB {
  /**
   * Create a new brand voice record
   */
  static async create(data: {
    workspaceId: string;
    name: string;
    samples: BrandVoiceSample[];
  }): Promise<BrandVoice> {
    const brandVoice = await prisma.brandVoice.create({
      data: {
        workspaceId: data.workspaceId,
        name: data.name,
        samples: data.samples as unknown as Prisma.InputJsonValue, // Fix: Convert via unknown
        status: 'ANALYZING',
        analysis: Prisma.JsonNull,
        isActive: false,
      },
      include: {
        workspace: true,
      },
    });

    return this.mapToDomain(brandVoice);
  }

  /**
   * Get brand voice by ID
   */
  static async getById(id: string): Promise<BrandVoice | null> {
    const brandVoice = await prisma.brandVoice.findUnique({
      where: { id },
      include: {
        workspace: true,
      },
    });

    return brandVoice ? this.mapToDomain(brandVoice) : null;
  }

  /**
   * Get active brand voice for workspace
   */
  static async getActive(workspaceId: string): Promise<BrandVoice | null> {
    const brandVoice = await prisma.brandVoice.findFirst({
      where: {
        workspaceId,
        isActive: true,
        status: 'COMPLETED',
      },
      include: {
        workspace: true,
      },
    });

    return brandVoice ? this.mapToDomain(brandVoice) : null;
  }

  /**
   * Get all brand voices for workspace
   */
  static async getAllByWorkspace(workspaceId: string): Promise<BrandVoice[]> {
    const brandVoices = await prisma.brandVoice.findMany({
      where: { workspaceId },
      include: {
        workspace: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return brandVoices.map(bv => this.mapToDomain(bv));
  }

  /**
   * Update brand voice analysis results
   */
  static async updateAnalysis(
    id: string,
    updates: {
      status: BrandVoiceStatus;
      analysis?: BrandVoiceAnalysis;
      systemPrompt?: string;
    }
  ): Promise<void> {
    const statusMap: Record<BrandVoiceStatus, 'ANALYZING' | 'COMPLETED' | 'FAILED'> = {
      'analyzing': 'ANALYZING',
      'completed': 'COMPLETED',
      'failed': 'FAILED'
    };

    const updateData: Prisma.BrandVoiceUpdateInput = {
      status: statusMap[updates.status],
    };

    if (updates.analysis) {
      // Fix: Convert via unknown
      updateData.analysis = updates.analysis as unknown as Prisma.InputJsonValue;
    }

    if (updates.systemPrompt !== undefined) {
      updateData.systemPrompt = updates.systemPrompt;
    }

    await prisma.brandVoice.update({
      where: { id },
      data: updateData,
    });
  }

  /**
   * Activate brand voice (deactivates others in workspace)
   */
  static async activate(id: string, workspaceId: string): Promise<void> {
    await prisma.$transaction(async (tx) => {
      await tx.brandVoice.updateMany({
        where: {
          workspaceId,
          id: { not: id },
        },
        data: { isActive: false },
      });

      await tx.brandVoice.update({
        where: { id },
        data: { isActive: true },
      });
    });
  }

  /**
   * Deactivate brand voice
   */
  static async deactivate(id: string): Promise<void> {
    await prisma.brandVoice.update({
      where: { id },
      data: { isActive: false },
    });
  }

  /**
   * Delete brand voice
   */
  static async delete(id: string): Promise<void> {
    await prisma.brandVoice.delete({
      where: { id },
    });
  }

  /**
   * Check if user has access to workspace
   */
  static async checkWorkspaceAccess(
    userId: string,
    workspaceId: string
  ): Promise<boolean> {
    const member = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId,
        },
      },
    });

    return !!member;
  }

  /**
   * Get usage statistics
   */
  static async getStats(workspaceId: string): Promise<BrandVoiceStats> {
    const allVoices = await this.getAllByWorkspace(workspaceId);
    
    return {
      total: allVoices.length,
      active: allVoices.filter(v => v.isActive).length,
      lastTrained: allVoices[0]?.createdAt.toISOString() || null,
    };
  }

  /**
   * Map Prisma model to domain model
   */
  private static mapToDomain(data: any): BrandVoice {
    const statusMap: Record<'ANALYZING' | 'COMPLETED' | 'FAILED', BrandVoiceStatus> = {
      'ANALYZING': 'analyzing',
      'COMPLETED': 'completed',
      'FAILED': 'failed'
    };

    const prismaStatus = data.status as 'ANALYZING' | 'COMPLETED' | 'FAILED';
    const status = statusMap[prismaStatus] || 'analyzing';

    return {
      id: data.id,
      workspaceId: data.workspaceId,
      name: data.name,
      status,
      // Fix: Convert via unknown for both analysis and samples
      analysis: (data.analysis as unknown as BrandVoiceAnalysis) || null,
      samples: (data.samples as unknown as BrandVoiceSample[]) || [],
      systemPrompt: data.systemPrompt || null,
      isActive: data.isActive || false,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  }
}

// Helper functions for easy access

/**
 * Get system prompt for content generation
 */
export async function getBrandVoicePrompt(workspaceId: string): Promise<string | null> {
  const brandVoice = await BrandVoiceDB.getActive(workspaceId);
  return brandVoice?.systemPrompt || null;
}

/**
 * Check if workspace has active brand voice
 */
export async function hasBrandVoice(workspaceId: string): Promise<boolean> {
  const brandVoice = await BrandVoiceDB.getActive(workspaceId);
  return !!brandVoice;
}

/**
 * Get brand voice information for display
 */
export async function getBrandVoiceInfo(workspaceId: string) {
  const brandVoice = await BrandVoiceDB.getActive(workspaceId);
  
  if (!brandVoice) return null;

  return {
    id: brandVoice.id,
    name: brandVoice.name,
    tone: brandVoice.analysis?.tone || [],
    isActive: brandVoice.isActive,
  };
}