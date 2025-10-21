// lib/validations.ts
import { z } from "zod";

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

// Workspace schemas
export const createWorkspaceSchema = z.object({
  name: z.string().min(2, "Workspace name must be at least 2 characters"),
});

export const updateWorkspaceSchema = z.object({
  name: z.string().min(2).optional(),
  image: z.string().url().optional(),
});

// Content generation schema
export const generateContentSchema = z.object({
  type: z.enum([
    "BLOG_POST",
    "SOCIAL_MEDIA",
    "EMAIL",
    "PRODUCT_DESCRIPTION",
    "AD_COPY",
    "VIDEO_SCRIPT",
    "PRESS_RELEASE",
    "SEO_CONTENT",
    "CUSTOM",
  ]),
  title: z.string().min(5, "Title must be at least 5 characters"),
  prompt: z.string().min(10, "Prompt must be at least 10 characters"),
  workspaceId: z.string(),
  metadata: z.object({
    tone: z.enum(["professional", "casual", "friendly", "formal", "humorous"]).optional(),
    length: z.enum(["short", "medium", "long"]).optional(),
    language: z.string().optional(),
    keywords: z.array(z.string()).optional(),
  }).optional(),
});

// Type exports
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type GenerateContentInput = z.infer<typeof generateContentSchema>;