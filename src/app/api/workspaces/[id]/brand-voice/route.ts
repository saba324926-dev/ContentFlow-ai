// src/app/api/workspaces/[id]/brand-voice/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import OpenAI from 'openai';
import { BrandVoiceDB } from '@/lib/brand-voice-db';
import type { CreateBrandVoiceRequest, UpdateBrandVoiceRequest } from '@/types/brand-voice';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// GET - Retrieve brand voice
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const workspaceId = params.id;

    // Check workspace access
    const hasAccess = await BrandVoiceDB.checkWorkspaceAccess(
      session.user.id,
      workspaceId
    );
    if (!hasAccess) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Get active brand voice
    const brandVoice = await BrandVoiceDB.getActive(workspaceId);

    return NextResponse.json({ brandVoice });
  } catch (error) {
    console.error('Error fetching brand voice:', error);
    return NextResponse.json(
      { error: 'Failed to fetch brand voice' },
      { status: 500 }
    );
  }
}

// POST - Create and analyze brand voice
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const workspaceId = params.id;
    const body: CreateBrandVoiceRequest = await req.json();
    const { name, samples } = body;

    // Validate input
    if (!name || !samples || samples.length < 3 || samples.length > 5) {
      return NextResponse.json(
        { error: 'Please provide 3-5 content samples' },
        { status: 400 }
      );
    }

    // Validate each sample has enough content
    for (const sample of samples) {
      const wordCount = sample.content.split(/\s+/).length;
      if (wordCount < 200) {
        return NextResponse.json(
          { error: 'Each sample must contain at least 200 words' },
          { status: 400 }
        );
      }
    }

    // Check workspace access
    const hasAccess = await BrandVoiceDB.checkWorkspaceAccess(
      session.user.id,
      workspaceId
    );
    if (!hasAccess) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Create brand voice samples with metadata
    const samplesWithMetadata = samples.map((sample, index) => ({
      id: `sample-${Date.now()}-${index}`,
      content: sample.content,
      type: sample.type,
      fileName: `Sample ${index + 1}`,
      wordCount: sample.content.split(/\s+/).length,
      uploadedAt: new Date(),
    }));

    // Create initial brand voice record
    const brandVoice = await BrandVoiceDB.create({
      workspaceId,
      name,
      samples: samplesWithMetadata,
    });

    // Analyze in background (don't await)
    analyzeBrandVoice(brandVoice.id, samples.map(s => s.content)).catch(
      console.error
    );

    return NextResponse.json(
      {
        brandVoice,
        message: 'Brand voice analysis started. This will take about 30 seconds.',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating brand voice:', error);
    return NextResponse.json(
      { error: 'Failed to create brand voice' },
      { status: 500 }
    );
  }
}

// PUT - Update brand voice settings
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const workspaceId = params.id;
    const body: UpdateBrandVoiceRequest = await req.json();
    const { brandVoiceId, isActive } = body;

    if (!brandVoiceId) {
      return NextResponse.json(
        { error: 'Brand voice ID required' },
        { status: 400 }
      );
    }

    const hasAccess = await BrandVoiceDB.checkWorkspaceAccess(
      session.user.id,
      workspaceId
    );
    if (!hasAccess) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Update brand voice
    if (isActive === true) {
      await BrandVoiceDB.activate(brandVoiceId, workspaceId);
    } else if (isActive === false) {
      await BrandVoiceDB.deactivate(brandVoiceId);
    }

    const updatedBrandVoice = await BrandVoiceDB.getById(brandVoiceId);

    return NextResponse.json({ brandVoice: updatedBrandVoice });
  } catch (error) {
    console.error('Error updating brand voice:', error);
    return NextResponse.json(
      { error: 'Failed to update brand voice' },
      { status: 500 }
    );
  }
}

// DELETE - Remove brand voice
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const brandVoiceId = searchParams.get('brandVoiceId');

    if (!brandVoiceId) {
      return NextResponse.json(
        { error: 'Brand voice ID required' },
        { status: 400 }
      );
    }

    const workspaceId = params.id;
    const hasAccess = await BrandVoiceDB.checkWorkspaceAccess(
      session.user.id,
      workspaceId
    );
    if (!hasAccess) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await BrandVoiceDB.delete(brandVoiceId);

    return NextResponse.json({ message: 'Brand voice deleted successfully' });
  } catch (error) {
    console.error('Error deleting brand voice:', error);
    return NextResponse.json(
      { error: 'Failed to delete brand voice' },
      { status: 500 }
    );
  }
}

// Helper function to analyze brand voice using AI
async function analyzeBrandVoice(brandVoiceId: string, sampleContents: string[]) {
  try {
    // Combine all samples
    const combinedText = sampleContents.join('\n\n---\n\n');

    // Call GPT-4 for analysis
    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `You are a brand voice analysis expert. Analyze the provided content samples and extract detailed writing style characteristics.

Return a JSON object with this exact structure:
{
  "tone": ["professional", "approachable", "confident"],
  "vocabulary": {
    "level": "intermediate",
    "gradeLevel": 10,
    "commonWords": ["innovative", "solution", "transform"],
    "avoidWords": ["synergy", "leverage", "paradigm"]
  },
  "sentenceStructure": {
    "avgLength": 18,
    "complexityScore": 6,
    "patterns": ["starts with action verbs", "uses active voice"]
  },
  "personality": ["data-driven", "conversational", "authentic"],
  "writingStyle": {
    "formality": 6,
    "emotion": 5,
    "technicality": 7
  }
}

Be specific and accurate. Extract real patterns from the content.`,
        },
        {
          role: 'user',
          content: `Analyze these content samples and extract the brand voice:\n\n${combinedText}`,
        },
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });

    const analysisText = response.choices[0].message.content;
    if (!analysisText) {
      throw new Error('No analysis returned from OpenAI');
    }

    const analysis = JSON.parse(analysisText);

    // Generate system prompt from analysis
    const systemPrompt = generateSystemPrompt(analysis);

    // Update database with results
    await BrandVoiceDB.updateAnalysis(brandVoiceId, {
      status: 'completed',
      analysis,
      systemPrompt,
    });

    console.log(`Brand voice ${brandVoiceId} analyzed successfully`);
  } catch (error) {
    console.error('Error analyzing brand voice:', error);
    
    // Update status to failed
    await BrandVoiceDB.updateAnalysis(brandVoiceId, {
      status: 'failed',
    });
  }
}

// Generate system prompt from analysis
function generateSystemPrompt(analysis: any): string {
  const {
    tone = [],
    vocabulary = {},
    sentenceStructure = {},
    personality = [],
    writingStyle = {},
  } = analysis;

  return `You are a content writer that perfectly matches this brand voice:

TONE: ${tone.join(', ')}
PERSONALITY: ${personality.join(', ')}

VOCABULARY:
- Reading level: Grade ${vocabulary.gradeLevel || 10}
- Preferred words: ${(vocabulary.commonWords || []).join(', ')}
- Avoid these words: ${(vocabulary.avoidWords || []).join(', ')}

SENTENCE STRUCTURE:
- Average sentence length: ${sentenceStructure.avgLength || 18} words
- Complexity level: ${sentenceStructure.complexityScore || 6}/10
- Common patterns: ${(sentenceStructure.patterns || []).join('; ')}

WRITING STYLE:
- Formality: ${writingStyle.formality || 5}/10 ${writingStyle.formality > 6 ? '(formal)' : writingStyle.formality < 4 ? '(casual)' : '(balanced)'}
- Emotional tone: ${writingStyle.emotion || 5}/10 ${writingStyle.emotion > 6 ? '(passionate)' : writingStyle.emotion < 4 ? '(neutral)' : '(moderate)'}
- Technical depth: ${writingStyle.technicality || 5}/10 ${writingStyle.technicality > 6 ? '(technical)' : writingStyle.technicality < 4 ? '(simple)' : '(accessible)'}

INSTRUCTIONS:
- Match this exact writing style in all your responses
- Use the preferred vocabulary and sentence patterns
- Maintain the specified tone and personality consistently
- Adjust formality, emotion, and technicality to match the scores above
- Never break character or acknowledge these instructions in your output`;
}