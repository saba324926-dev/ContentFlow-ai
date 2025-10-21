// src/app/components/templates/TemplateForm.tsx

'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, Sparkles } from 'lucide-react';
import type { Template, TemplateVariable } from '@/types/template';
import toast from 'react-hot-toast';

interface Props {
  template: Template;
  open: boolean;
  onClose: () => void;
  onGenerate: (values: Record<string, any>, title: string) => Promise<void>;
  workspaceId: string;
}

export default function TemplateForm({ template, open, onClose, onGenerate, workspaceId }: Props) {
  const [values, setValues] = useState<Record<string, any>>({});
  const [title, setTitle] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleChange = (name: string, value: any) => {
    setValues(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate required fields
    const missingFields = template.variables
      .filter(v => v.required && !values[v.name])
      .map(v => v.label);

    if (missingFields.length > 0) {
      toast.error(`Please fill in: ${missingFields.join(', ')}`);
      return;
    }

    if (!title.trim()) {
      toast.error('Please enter a title');
      return;
    }

    setIsGenerating(true);

    try {
      await onGenerate(values, title);
      toast.success('Content generated successfully!');
      onClose();
      // Reset form
      setValues({});
      setTitle('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to generate content');
    } finally {
      setIsGenerating(false);
    }
  };

  const renderVariable = (variable: TemplateVariable) => {
    switch (variable.type) {
      case 'text':
        return (
          <Input
            placeholder={variable.placeholder}
            value={values[variable.name] || ''}
            onChange={(e) => handleChange(variable.name, e.target.value)}
            required={variable.required}
          />
        );

      case 'textarea':
        return (
          <Textarea
            placeholder={variable.placeholder}
            value={values[variable.name] || ''}
            onChange={(e) => handleChange(variable.name, e.target.value)}
            required={variable.required}
            rows={4}
          />
        );

      case 'number':
        return (
          <Input
            type="number"
            placeholder={variable.placeholder}
            value={values[variable.name] || ''}
            onChange={(e) => handleChange(variable.name, parseInt(e.target.value))}
            required={variable.required}
          />
        );

      case 'select':
        return (
          <Select
            value={values[variable.name] || variable.defaultValue}
            onValueChange={(value) => handleChange(variable.name, value)}
          >
            <SelectTrigger>
              <SelectValue placeholder={variable.placeholder || 'Select...'} />
            </SelectTrigger>
            <SelectContent>
              {variable.options?.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case 'checkbox':
        return (
          <div className="flex items-center space-x-2">
            <Checkbox
              checked={values[variable.name] || variable.defaultValue || false}
              onCheckedChange={(checked) => handleChange(variable.name, checked)}
            />
            <span className="text-sm">{variable.description || variable.label}</span>
          </div>
        );

      case 'multiselect':
        return (
          <div className="space-y-2">
            {variable.options?.map((option) => (
              <div key={option} className="flex items-center space-x-2">
                <Checkbox
                  checked={(values[variable.name] || []).includes(option)}
                  onCheckedChange={(checked) => {
                    const current = values[variable.name] || [];
                    if (checked) {
                      handleChange(variable.name, [...current, option]);
                    } else {
                      handleChange(variable.name, current.filter((v: string) => v !== option));
                    }
                  }}
                />
                <span className="text-sm">{option}</span>
              </div>
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <DialogTitle>{template.name}</DialogTitle>
          </div>
          <DialogDescription>{template.description}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title Field */}
          <div className="space-y-2">
            <Label htmlFor="title">
              Content Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="title"
              placeholder="Enter a title for your content"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          {/* Template Variables */}
          {template.variables.map((variable) => (
            <div key={variable.name} className="space-y-2">
              <Label htmlFor={variable.name}>
                {variable.label}
                {variable.required && <span className="text-destructive ml-1">*</span>}
              </Label>
              {variable.description && (
                <p className="text-sm text-muted-foreground">{variable.description}</p>
              )}
              {renderVariable(variable)}
            </div>
          ))}

          {/* Structure Options */}
          {template.structure?.includeOptions && (
            <div className="space-y-3">
              <Label>Include in Content:</Label>
              {template.structure.includeOptions.map((option) => (
                <div key={option.name} className="flex items-center space-x-2">
                  <Checkbox
                    id={option.name}
                    checked={values[option.name] ?? option.defaultChecked}
                    onCheckedChange={(checked) => handleChange(option.name, checked)}
                  />
                  <label htmlFor={option.name} className="text-sm cursor-pointer">
                    {option.label}
                  </label>
                </div>
              ))}
            </div>
          )}

          {/* Word Count Options */}
          {template.structure?.wordCountOptions && (
            <div className="space-y-2">
              <Label>Word Count:</Label>
              <Select
                value={values.wordCount || String(template.structure.wordCountOptions[0])}
                onValueChange={(value) => handleChange('wordCount', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {template.structure.wordCountOptions.map((count) => (
                    <SelectItem key={count} value={String(count)}>
                      {count} words
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Tone Options */}
          {template.structure?.toneOptions && (
            <div className="space-y-2">
              <Label>Tone:</Label>
              <Select
                value={values.tone || template.structure.toneOptions[0]}
                onValueChange={(value) => handleChange('tone', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {template.structure.toneOptions.map((tone) => (
                    <SelectItem key={tone} value={tone}>
                      {tone}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isGenerating}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isGenerating} className="flex-1">
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate Content
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}