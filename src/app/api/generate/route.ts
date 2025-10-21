// app/api/v1/generate/route.ts
// Public API endpoint for generating content with API key

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateWithOpenAI } from "@/lib/openai";
import { calculateCredits } from "@/lib/utils";
import { getBrandVoicePrompt } from "@/lib/brand-voice-db";

export async function POST(req: Request) {
  try {
    // Get API key from header
    const apiKey = req.headers.get("x-api-key");
    
    if (!apiKey) {
      return NextResponse.json(
        { error: "API key is required" },
        { status: 401 }
      );
    }

    // Validate API key
    const validKey = await prisma.apiKey.findUnique({
      where: { key: apiKey },
      include: {
        user: true,
        workspace: true,
      },
    });

    if (!validKey) {
      return NextResponse.json(
        { error: "Invalid API key" },
        { status: 401 }
      );
    }

    // Check if key is expired
    if (validKey.expiresAt && validKey.expiresAt < new Date()) {
      return NextResponse.json(
        { error: "API key has expired" },
        { status: 401 }
      );
    }

    // Check workspace credits
    if (validKey.workspace.credits < 1) {
      return NextResponse.json(
        { error: "Insufficient credits" },
        { status: 402 }
      );
    }

    const body = await req.json();
    const { type, title, prompt, metadata, useBrandVoice = true } = body;

    // Validate required fields
    if (!type || !title || !prompt) {
      return NextResponse.json(
        { error: "Missing required fields: type, title, prompt" },
        { status: 400 }
      );
    }

    // Get brand voice if enabled
    let brandVoicePrompt: string | null = null;
    if (useBrandVoice) {
      brandVoicePrompt = await getBrandVoicePrompt(validKey.workspaceId);
    }

    // Generate content with brand voice
    const { content, tokensUsed } = await generateWithOpenAI(
      prompt,
      type,
      metadata,
      brandVoicePrompt // Pass brand voice to generation
    );

    const creditsUsed = calculateCredits(tokensUsed);

    // Save content
    const savedContent = await prisma.content.create({
      data: {
        workspaceId: validKey.workspaceId,
        userId: validKey.userId,
        type,
        title,
        prompt,
        content,
        tokensUsed,
        creditsUsed,
        status: "COMPLETED",
        metadata: {
          ...(metadata || {}),
          usedBrandVoice: !!brandVoicePrompt, // Track if brand voice was used
        },
      },
    });

    // Update workspace credits
    await prisma.workspace.update({
      where: { id: validKey.workspaceId },
      data: {
        credits: {
          decrement: creditsUsed,
        },
      },
    });

    // Update API key last used
    await prisma.apiKey.update({
      where: { id: validKey.id },
      data: { lastUsedAt: new Date() },
    });

    // Create credit transaction
    await prisma.creditTransaction.create({
      data: {
        userId: validKey.userId,
        workspaceId: validKey.workspaceId,
        amount: -creditsUsed,
        type: "USAGE",
        description: `API: Generated ${type} content${brandVoicePrompt ? ' (with brand voice)' : ''}`,
        metadata: {
          contentId: savedContent.id,
          apiKeyId: validKey.id,
          usedBrandVoice: !!brandVoicePrompt,
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: savedContent.id,
        content: savedContent.content,
        tokensUsed,
        creditsUsed,
        creditsRemaining: validKey.workspace.credits - creditsUsed,
        usedBrandVoice: !!brandVoicePrompt, // Inform client if brand voice was used
      },
    });
  } catch (error: any) {
    console.error("API generate error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate content" },
      { status: 500 }
    );
  }
}