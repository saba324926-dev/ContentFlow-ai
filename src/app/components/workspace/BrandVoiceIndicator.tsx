// src/app/components/workspace/BrandVoiceIndicator.tsx

'use client';

import { useEffect, useState } from 'react';
import { Sparkles, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface BrandVoiceInfo {
  name: string;
  tone: string[];
  isActive: boolean;
}

interface Props {
  workspaceId: string;
  variant?: 'compact' | 'full' | 'banner';
  showLink?: boolean;
}

export default function BrandVoiceIndicator({
  workspaceId,
  variant = 'compact',
  showLink = true,
}: Props) {
  const [brandVoice, setBrandVoice] = useState<BrandVoiceInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBrandVoice();
  }, [workspaceId]);

  const fetchBrandVoice = async () => {
    try {
      const response = await fetch(`/api/workspaces/${workspaceId}/brand-voice`);
      if (response.ok) {
        const data = await response.json();
        if (data.brandVoice && data.brandVoice.isActive) {
          setBrandVoice({
            name: data.brandVoice.name,
            tone: data.brandVoice.analysis?.tone || [],
            isActive: true,
          });
        }
      }
    } catch (error) {
      console.error('Failed to fetch brand voice:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return null;
  }

  if (!brandVoice) {
    return null;
  }

  // Compact variant - Small badge
  if (variant === 'compact') {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium">
        <Sparkles className="w-3.5 h-3.5" />
        <span>Brand Voice Active</span>
      </div>
    );
  }

  // Banner variant - Full width notification
  if (variant === 'banner') {
    return (
      <div className="w-full px-4 py-3 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-l-4 border-primary rounded-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/20 rounded-lg">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="font-semibold text-primary">Brand Voice Active</p>
                <span className="px-2 py-0.5 bg-primary/20 text-primary text-xs rounded-full">
                  {brandVoice.name}
                </span>
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">
                Content will automatically match your brand style:{' '}
                {brandVoice.tone.slice(0, 3).join(', ')}
              </p>
            </div>
          </div>
          {showLink && (
            <Link
              href={`/workspace/${workspaceId}/settings?tab=brand-voice`}
              className="flex items-center gap-1 px-3 py-1.5 text-sm text-primary hover:bg-primary/10 rounded-lg transition-colors"
            >
              Manage
              <ChevronRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>
    );
  }

  // Full variant - Detailed card
  return (
    <div className="p-4 border rounded-lg bg-card space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Sparkles className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold">{brandVoice.name}</h3>
            <p className="text-sm text-muted-foreground">Active Brand Voice</p>
          </div>
        </div>
        <div className="px-2 py-1 bg-green-500/10 text-green-600 text-xs font-medium rounded">
          ACTIVE
        </div>
      </div>

      {brandVoice.tone.length > 0 && (
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-2">Tone</p>
          <div className="flex flex-wrap gap-1.5">
            {brandVoice.tone.map((tone) => (
              <span
                key={tone}
                className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full"
              >
                {tone}
              </span>
            ))}
          </div>
        </div>
      )}

      {showLink && (
        <Link
          href={`/workspace/${workspaceId}/settings?tab=brand-voice`}
          className="flex items-center justify-center gap-1 w-full px-3 py-2 text-sm text-primary hover:bg-primary/10 rounded-lg transition-colors border border-primary/20"
        >
          View Style Guide
          <ChevronRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  );
}