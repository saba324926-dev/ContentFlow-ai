// src/app/types/template.ts

export type TemplateCategory = 
  | 'blog'
  | 'social'
  | 'email'
  | 'video'
  | 'ecommerce'
  | 'business'
  | 'custom';

export type TemplateVariableType = 'text' | 'textarea' | 'number' | 'select' | 'checkbox' | 'multiselect';

export interface TemplateVariable {
  name: string;
  label: string;
  type: TemplateVariableType;
  required: boolean;
  placeholder?: string;
  defaultValue?: any;
  options?: string[]; // For select/multiselect
  description?: string;
}

export interface TemplateStructure {
  sections?: string[];
  includeOptions?: {
    name: string;
    label: string;
    defaultChecked: boolean;
  }[];
  wordCountOptions?: number[];
  toneOptions?: string[];
}

export interface Template {
  id: string;
  name: string;
  description: string;
  type: string;
  category: TemplateCategory;
  prompt: string;
  systemPrompt?: string;
  variables: TemplateVariable[];
  structure?: TemplateStructure;
  isPublic: boolean;
  isCustom: boolean;
  createdBy?: string;
  workspaceId?: string;
  usageCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTemplateRequest {
  name: string;
  description: string;
  type: string;
  category: TemplateCategory;
  prompt: string;
  systemPrompt?: string;
  variables: TemplateVariable[];
  structure?: TemplateStructure;
  isPublic?: boolean;
  workspaceId?: string;
}

export interface GenerateFromTemplateRequest {
  templateId: string;
  workspaceId: string;
  values: Record<string, any>;
  title: string;
}