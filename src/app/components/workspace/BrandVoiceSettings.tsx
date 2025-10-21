// src/app/components/workspace/BrandVoiceSettings.tsx

'use client';

import { useState, useCallback, useEffect } from 'react';
import { Upload, FileText, Sparkles, Check, X, Loader2, Info, Trash2 } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import type { BrandVoice, BrandVoiceAnalysis, ContentType } from '@/app/types/brand-voice';

interface Sample {
  id: string;
  content: string;
  type: ContentType;
  fileName: string;
}

interface Props {
  workspaceId: string;
}

export default function BrandVoiceSettings({ workspaceId }: Props) {
  const [samples, setSamples] = useState<Sample[]>([]);
  const [brandName, setBrandName] = useState('My Brand Voice');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<BrandVoiceAnalysis | null>(null);
  const [activeVoice, setActiveVoice] = useState<BrandVoice | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Load existing brand voice on mount
  useEffect(() => {
    fetchBrandVoice();
  }, [workspaceId]);

  const fetchBrandVoice = async () => {
    try {
      const response = await fetch(`/api/workspaces/${workspaceId}/brand-voice`);
      if (response.ok) {
        const data = await response.json();
        if (data.brandVoice) {
          setActiveVoice(data.brandVoice);
          setAnalysis(data.brandVoice.analysis);
          setBrandName(data.brandVoice.name);
        }
      }
    } catch (err) {
      console.error('Failed to fetch brand voice:', err);
    }
  };

  // File upload handler
  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (samples.length + acceptedFiles.length > 5) {
        setError('Maximum 5 samples allowed');
        return;
      }

      setError(null);
      const newSamples: Sample[] = [];

      for (const file of acceptedFiles) {
        try {
          const content = await file.text();

          // Validate content length (min 200 words)
          const wordCount = content.split(/\s+/).length;
          if (wordCount < 200) {
            setError(`${file.name} is too short. Minimum 200 words required (${wordCount} words found).`);
            continue;
          }

          // Detect content type from filename
          let type: ContentType = 'other';
          const lowerName = file.name.toLowerCase();
          if (lowerName.includes('blog')) type = 'blog';
          else if (lowerName.includes('social') || lowerName.includes('post')) type = 'social';
          else if (lowerName.includes('email')) type = 'email';

          newSamples.push({
            id: Math.random().toString(36).substring(7),
            content,
            type,
            fileName: file.name,
          });
        } catch (err) {
          setError(`Failed to read ${file.name}`);
          console.error(err);
        }
      }

      setSamples((prev) => [...prev, ...newSamples]);
    },
    [samples]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/plain': ['.txt'],
      'text/markdown': ['.md'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 5,
    disabled: samples.length >= 5,
  });

  // Remove sample
  const removeSample = (id: string) => {
    setSamples((prev) => prev.filter((s) => s.id !== id));
    setError(null);
  };

  // Analyze brand voice
  const analyzeBrandVoice = async () => {
    if (samples.length < 3) {
      setError('Please upload at least 3 samples');
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch(`/api/workspaces/${workspaceId}/brand-voice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: brandName,
          samples: samples.map((s) => ({ content: s.content, type: s.type })),
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Analysis failed');
      }

      const data = await response.json();

      // Poll for completion
      await pollAnalysisStatus(data.brandVoice.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
      setIsAnalyzing(false);
    }
  };

  // Poll for analysis completion
  const pollAnalysisStatus = async (brandVoiceId: string) => {
    const maxAttempts = 30; // 60 seconds max
    let attempts = 0;

    const poll = setInterval(async () => {
      attempts++;

      try {
        const response = await fetch(`/api/workspaces/${workspaceId}/brand-voice`);
        const data = await response.json();

        if (data.brandVoice?.id === brandVoiceId) {
          if (data.brandVoice.status === 'completed') {
            clearInterval(poll);
            setAnalysis(data.brandVoice.analysis);
            setActiveVoice(data.brandVoice);
            setIsAnalyzing(false);
            setSuccess('Brand voice analyzed successfully!');
          } else if (data.brandVoice.status === 'failed' || attempts >= maxAttempts) {
            clearInterval(poll);
            setError('Analysis failed. Please try again.');
            setIsAnalyzing(false);
          }
        }
      } catch (err) {
        clearInterval(poll);
        setError('Failed to check analysis status');
        setIsAnalyzing(false);
      }
    }, 2000);
  };

  // Activate brand voice
  const activateBrandVoice = async () => {
    if (!activeVoice) return;

    try {
      const response = await fetch(`/api/workspaces/${workspaceId}/brand-voice`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandVoiceId: activeVoice.id,
          isActive: true,
        }),
      });

      if (!response.ok) throw new Error('Activation failed');

      setSuccess('Brand voice activated! All future content will use this style.');
      await fetchBrandVoice();
    } catch (err) {
      setError('Failed to activate brand voice');
    }
  };

  // Delete brand voice
  const deleteBrandVoice = async () => {
    if (!activeVoice || !confirm('Are you sure you want to delete this brand voice?')) return;

    try {
      const response = await fetch(
        `/api/workspaces/${workspaceId}/brand-voice?brandVoiceId=${activeVoice.id}`,
        { method: 'DELETE' }
      );

      if (!response.ok) throw new Error('Deletion failed');

      setSuccess('Brand voice deleted successfully');
      setActiveVoice(null);
      setAnalysis(null);
      setSamples([]);
    } catch (err) {
      setError('Failed to delete brand voice');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">AI Brand Voice Training</h1>
        <p className="text-muted-foreground">
          Upload 3-5 examples of your best content. AI will learn your unique writing style.
        </p>
      </div>

      {/* Alerts */}
      {error && (
        <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive">
          {error}
        </div>
      )}
      {success && (
        <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg text-green-600">
          {success}
        </div>
      )}

      {/* Existing Brand Voice */}
      {activeVoice && activeVoice.isActive && (
        <div className="border rounded-lg p-6 bg-primary/5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">{activeVoice.name}</h3>
                <p className="text-sm text-muted-foreground">Currently Active</p>
              </div>
            </div>
            <button
              onClick={deleteBrandVoice}
              className="p-2 hover:bg-destructive/10 rounded-lg text-destructive"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Step 1: Upload Samples */}
      <div className="border rounded-lg p-6 space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">
            1
          </div>
          <h2 className="text-xl font-semibold">Upload Content Samples</h2>
        </div>

        <div className="space-y-4">
          <input
            type="text"
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            placeholder="Brand Voice Name (e.g., 'Marketing Blog Voice')"
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />

          {/* Dropzone */}
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              isDragActive
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50'
            } ${samples.length >= 5 ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <input {...getInputProps()} />
            <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg font-medium mb-2">
              {isDragActive ? 'Drop files here' : 'Drag & drop files or click to browse'}
            </p>
            <p className="text-sm text-muted-foreground">
              Upload 3-5 samples (.txt, .md, .doc, .docx) • {samples.length}/5 uploaded
            </p>
          </div>

          {/* Sample List */}
          {samples.length > 0 && (
            <div className="space-y-2">
              {samples.map((sample) => (
                <div
                  key={sample.id}
                  className="flex items-center gap-3 p-3 border rounded-lg bg-card"
                >
                  <FileText className="w-5 h-5 text-primary flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{sample.fileName}</p>
                    <p className="text-sm text-muted-foreground">
                      {sample.type} • {sample.content.split(/\s+/).length} words
                    </p>
                  </div>
                  <button
                    onClick={() => removeSample(sample.id)}
                    className="p-1 hover:bg-destructive/10 rounded"
                  >
                    <X className="w-4 h-4 text-destructive" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Info Box */}
          <div className="flex gap-2 p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-lg">
            <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-900 dark:text-blue-100">
              <p className="font-medium mb-1">Tips for best results:</p>
              <ul className="list-disc list-inside space-y-1 text-blue-800 dark:text-blue-200">
                <li>Use your best, most polished content</li>
                <li>Each sample should be 200+ words</li>
                <li>Include variety: blogs, emails, social posts</li>
                <li>All samples should be in the same brand voice</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Step 2: Analyze */}
      <div className="border rounded-lg p-6 space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">
            2
          </div>
          <h2 className="text-xl font-semibold">Analyze Brand Voice</h2>
        </div>

        <button
          onClick={analyzeBrandVoice}
          disabled={samples.length < 3 || isAnalyzing}
          className="w-full px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Analyzing... (~30 seconds)
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Analyze Brand Voice
            </>
          )}
        </button>
      </div>

      {/* Step 3: Review Results */}
      {analysis && (
        <div className="border rounded-lg p-6 space-y-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold">
              3
            </div>
            <h2 className="text-xl font-semibold">Review Style Guide</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {/* Tone */}
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">Tone</h3>
              <div className="flex flex-wrap gap-2">
                {analysis.tone.map((t) => (
                  <span
                    key={t}
                    className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Personality */}
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">Personality</h3>
              <div className="flex flex-wrap gap-2">
                {analysis.personality.map((p) => (
                  <span
                    key={p}
                    className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm"
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>

            {/* Vocabulary */}
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">Vocabulary</h3>
              <p className="text-sm text-muted-foreground mb-2">
                {analysis.vocabulary.level} • Grade {analysis.vocabulary.gradeLevel} reading
                level
              </p>
              <div className="space-y-2">
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-1">Common words:</p>
                  <p className="text-sm">{analysis.vocabulary.commonWords.join(', ')}</p>
                </div>
              </div>
            </div>

            {/* Sentence Structure */}
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">Sentence Structure</h3>
              <p className="text-sm text-muted-foreground mb-2">
                Avg: {analysis.sentenceStructure.avgLength} words • Complexity:{' '}
                {analysis.sentenceStructure.complexityScore}/10
              </p>
              <ul className="text-sm space-y-1">
                {analysis.sentenceStructure.patterns.map((p, i) => (
                  <li key={i}>• {p}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Writing Style Meters */}
          <div className="space-y-3">
            <h3 className="font-semibold">Writing Style</h3>
            {Object.entries(analysis.writingStyle).map(([key, value]) => (
              <div key={key}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="capitalize">{key}</span>
                  <span className="text-muted-foreground">{value}/10</span>
                </div>
                <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${value * 10}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Activate Button */}
          {!activeVoice?.isActive && (
            <button
              onClick={activateBrandVoice}
              className="w-full px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 flex items-center justify-center gap-2 transition-colors"
            >
              <Check className="w-5 h-5" />
              Activate Brand Voice
            </button>
          )}
        </div>
      )}
    </div>
  );
}