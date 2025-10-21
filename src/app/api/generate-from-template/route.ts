// src/app/api/generate-from-template/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { TemplateDB } from '@/lib/template-db';
import { prisma } from '@/lib/prisma';
import { ContentStatus, ContentType } from '@prisma/client';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { templateId, workspaceId, values, title } = body;

    if (!templateId || !workspaceId || !values || !title) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get template
    const template = await TemplateDB.getById(templateId);
    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }

    // Replace variables in prompt
    let finalPrompt = template.prompt;
    for (const [key, value] of Object.entries(values)) {
      const regex = new RegExp(`{{${key}}}`, 'g');
      finalPrompt = finalPrompt.replace(regex, String(value));
    }

    // Default system prompt
    const systemPrompt = template.systemPrompt || 'You are a helpful content writer that creates engaging, professional content.';

    // Call OpenAI API directly
    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: finalPrompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!openaiResponse.ok) {
      const errorData = await openaiResponse.json().catch(() => ({}));
      console.error('OpenAI API error:', errorData);
      throw new Error('Failed to generate content with AI');
    }

    const aiData = await openaiResponse.json();
    const generatedText = aiData.choices[0]?.message?.content || '';

    if (!generatedText) {
      throw new Error('No content generated from AI');
    }

    // Map template type to ContentType enum - default to BLOG_POST if not found
    const contentType = Object.values(ContentType).includes(template.type as ContentType)
      ? (template.type as ContentType)
      : ContentType.BLOG_POST;

    // Save content to database using Prisma directly
    // Build data object based on what fields your Content model actually has
    const contentData: any = {
      title,
      content: generatedText,
      type: contentType,
      status: ContentStatus.PENDING,
      metadata: {
        templateName: template.name,
        templateId: templateId,
        variables: values,
      },
    };

    // Add workspace relation
    contentData.workspace = {
      connect: { id: workspaceId }
    };

    // Add user relation
    contentData.user = {
      connect: { id: session.user.id }
    };

    const content = await prisma.content.create({
      data: contentData,
    });

    // Increment template usage count
    await TemplateDB.incrementUsage(templateId);

    return NextResponse.json({ content }, { status: 201 });
  } catch (error: any) {
    console.error('Failed to generate content from template:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate content' },
      { status: 500 }
    );
  }
}