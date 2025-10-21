// src/app/lib/template-db.ts

import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import type { Template, TemplateCategory } from '@/types/template';

export class TemplateDB {
  /**
   * Get all templates (public + workspace-specific)
   */
  static async getAll(workspaceId?: string): Promise<Template[]> {
    const where: Prisma.TemplateWhereInput = {
      OR: [
        { isPublic: true },
        { workspaceId: workspaceId || undefined },
      ],
    };

    const templates = await prisma.template.findMany({
      where,
      orderBy: [
        { isPublic: 'desc' },
        { usageCount: 'desc' },
        { createdAt: 'desc' },
      ],
    });

    return templates.map(this.mapToDomain);
  }

  /**
   * Get templates by category
   */
  static async getByCategory(category: TemplateCategory, workspaceId?: string): Promise<Template[]> {
    const where: Prisma.TemplateWhereInput = {
      category,
      OR: [
        { isPublic: true },
        { workspaceId: workspaceId || undefined },
      ],
    };

    const templates = await prisma.template.findMany({
      where,
      orderBy: { usageCount: 'desc' },
    });

    return templates.map(this.mapToDomain);
  }

  /**
   * Get template by ID
   */
  static async getById(id: string): Promise<Template | null> {
    const template = await prisma.template.findUnique({
      where: { id },
    });

    return template ? this.mapToDomain(template) : null;
  }

  /**
   * Create custom template
   */
  static async create(data: {
    name: string;
    description: string;
    type: string;
    category: TemplateCategory;
    prompt: string;
    systemPrompt?: string;
    variables: any[];
    structure?: any;
    isPublic: boolean;
    createdBy?: string;
    workspaceId?: string;
  }): Promise<Template> {
    const template = await prisma.template.create({
      data: {
        name: data.name,
        description: data.description,
        type: data.type,
        category: data.category,
        prompt: data.prompt,
        systemPrompt: data.systemPrompt,
        variables: data.variables as unknown as Prisma.InputJsonValue,
        structure: data.structure as unknown as Prisma.InputJsonValue,
        isPublic: data.isPublic,
        isCustom: true,
        createdBy: data.createdBy,
        workspaceId: data.workspaceId,
      },
    });

    return this.mapToDomain(template);
  }

  /**
   * Update template
   */
  static async update(id: string, data: Partial<Template>): Promise<Template> {
    const updateData: Prisma.TemplateUpdateInput = {};

    if (data.name) updateData.name = data.name;
    if (data.description) updateData.description = data.description;
    if (data.prompt) updateData.prompt = data.prompt;
    if (data.systemPrompt !== undefined) updateData.systemPrompt = data.systemPrompt;
    if (data.variables) updateData.variables = data.variables as unknown as Prisma.InputJsonValue;
    if (data.structure) updateData.structure = data.structure as unknown as Prisma.InputJsonValue;
    if (data.isPublic !== undefined) updateData.isPublic = data.isPublic;

    const template = await prisma.template.update({
      where: { id },
      data: updateData,
    });

    return this.mapToDomain(template);
  }

  /**
   * Delete template
   */
  static async delete(id: string): Promise<void> {
    await prisma.template.delete({
      where: { id },
    });
  }

  /**
   * Increment usage count
   */
  static async incrementUsage(id: string): Promise<void> {
    await prisma.template.update({
      where: { id },
      data: {
        usageCount: { increment: 1 },
      },
    });
  }

  /**
   * Get popular templates
   */
  static async getPopular(limit: number = 10): Promise<Template[]> {
    const templates = await prisma.template.findMany({
      where: { isPublic: true },
      orderBy: { usageCount: 'desc' },
      take: limit,
    });

    return templates.map(this.mapToDomain);
  }

  /**
   * Search templates
   */
  static async search(query: string, workspaceId?: string): Promise<Template[]> {
    const where: Prisma.TemplateWhereInput = {
      AND: [
        {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
            { category: { contains: query, mode: 'insensitive' } },
          ],
        },
        {
          OR: [
            { isPublic: true },
            { workspaceId: workspaceId || undefined },
          ],
        },
      ],
    };

    const templates = await prisma.template.findMany({
      where,
      orderBy: { usageCount: 'desc' },
    });

    return templates.map(this.mapToDomain);
  }

  /**
   * Map Prisma model to domain model
   */
  private static mapToDomain(data: any): Template {
    return {
      id: data.id,
      name: data.name,
      description: data.description,
      type: data.type,
      category: data.category,
      prompt: data.prompt,
      systemPrompt: data.systemPrompt || undefined,
      variables: (data.variables as any) || [],
      structure: (data.structure as any) || undefined,
      isPublic: data.isPublic,
      isCustom: data.isCustom,
      createdBy: data.createdBy || undefined,
      workspaceId: data.workspaceId || undefined,
      usageCount: data.usageCount,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  }
}