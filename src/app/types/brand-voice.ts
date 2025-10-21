// src/app/types/brand-voice.ts

export type BrandVoiceStatus = 'analyzing' | 'completed' | 'failed';
export type ContentType = 'blog' | 'social' | 'email' | 'other';

export interface BrandVoiceSample {
  id: string;
  content: string;
  type: ContentType;
  fileName: string;
  wordCount: number;
  uploadedAt: Date;
}

export interface VocabularyAnalysis {
  level: string;
  gradeLevel: number;
  commonWords: string[];
  avoidWords: string[];
  technicalTerms?: string[];
}

export interface SentenceStructure {
  avgLength: number;
  complexityScore: number;
  patterns: string[];
}

export interface WritingStyle {
  formality: number; // 1-10
  emotion: number; // 1-10
  technicality: number; // 1-10
}

export interface BrandVoiceAnalysis {
  tone: string[];
  vocabulary: VocabularyAnalysis;
  sentenceStructure: SentenceStructure;
  personality: string[];
  writingStyle: WritingStyle;
}

export interface BrandVoice {
  id: string;
  workspaceId: string;
  name: string;
  status: BrandVoiceStatus;
  analysis: BrandVoiceAnalysis | null;
  samples: BrandVoiceSample[];
  systemPrompt: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateBrandVoiceRequest {
  name: string;
  samples: Array<{
    content: string;
    type: ContentType;
  }>;
}

export interface UpdateBrandVoiceRequest {
  brandVoiceId: string;
  isActive?: boolean;
  adjustments?: Partial<BrandVoiceAnalysis>;
}

export interface BrandVoiceResponse {
  brandVoice: BrandVoice | null;
  message?: string;
}

export interface BrandVoiceStats {
  total: number;
  active: number;
  lastTrained: string | null;
}