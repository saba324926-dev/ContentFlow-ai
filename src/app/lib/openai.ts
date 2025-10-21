// lib/openai.ts
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface GenerateOptions {
  tone?: string;
  length?: string;
  language?: string;
  keywords?: string[];
}

export async function generateWithOpenAI(
  prompt: string,
  type: string,
  metadata?: GenerateOptions
): Promise<{ content: string; tokensUsed: number }> {
  try {
    const systemMessage = getSystemMessage(type, metadata);
    const maxTokens = getMaxTokens(metadata?.length);

    const completion = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        { role: "system", content: systemMessage },
        { role: "user", content: prompt },
      ],
      temperature: 0.7,
      max_tokens: maxTokens,
    });

    const content = completion.choices[0]?.message?.content || "";
    const tokensUsed = completion.usage?.total_tokens || 0;

    return { content, tokensUsed };
  } catch (error) {
    console.error("OpenAI API Error:", error);
    throw new Error("Failed to generate content");
  }
}

function getSystemMessage(type: string, metadata?: GenerateOptions): string {
  const tone = metadata?.tone || "professional";
  const language = metadata?.language || "English";
  const keywords = metadata?.keywords?.join(", ") || "";

  const messages: Record<string, string> = {
    BLOG_POST: `You are an expert blog post writer. Create engaging, SEO-optimized blog posts with proper structure (intro, body, conclusion). Use ${tone} tone. Write in ${language}.${keywords ? ` Include keywords: ${keywords}` : ""}`,
    
    SOCIAL_MEDIA: `You are a social media expert. Create engaging posts with hashtags and CTAs. Use ${tone} tone. Write in ${language}.`,
    
    EMAIL: `You are an email marketing expert. Write compelling emails with clear CTAs. Use ${tone} tone. Write in ${language}.`,
    
    PRODUCT_DESCRIPTION: `You are an e-commerce copywriter. Write persuasive product descriptions highlighting benefits. Use ${tone} tone. Write in ${language}.`,
    
    AD_COPY: `You are an advertising copywriter. Create attention-grabbing ad copy with strong CTAs. Use ${tone} tone. Write in ${language}.`,
    
    VIDEO_SCRIPT: `You are a video script writer. Create engaging video scripts with clear structure (hook, content, CTA). Use ${tone} tone. Write in ${language}.`,
    
    PRESS_RELEASE: `You are a PR professional. Write professional press releases following standard format. Use ${tone} tone. Write in ${language}.`,
    
    SEO_CONTENT: `You are an SEO content writer. Create search-optimized content with natural keyword integration. Use ${tone} tone. Write in ${language}.${keywords ? ` Target keywords: ${keywords}` : ""}`,
    
    CUSTOM: `You are a professional content writer. Create high-quality content based on the requirements. Use ${tone} tone. Write in ${language}.`,
  };

  return messages[type] || messages.CUSTOM;
}

function getMaxTokens(length?: string): number {
  const lengths: Record<string, number> = {
    short: 500,
    medium: 1000,
    long: 2000,
  };
  return lengths[length || "medium"];
}