'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Loader2, Plus, Trash2, Info, Save, Sparkles } from 'lucide-react';
import type { Template, TemplateVariable, TemplateCategory } from '@/types/template';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

interface Props {
  template: Template;
  workspaceId: string;
  canEdit: boolean;
}

export default function TemplateEditor({ template: initialTemplate, workspaceId, canEdit }: Props) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: initialTemplate.name,
    description: initialTemplate.description,
    type: initialTemplate.type,
    category: initialTemplate.category,
    prompt: initialTemplate.prompt,
    systemPrompt: initialTemplate.systemPrompt || '',
    isPublic: initialTemplate.isPublic,
  });
  const [variables, setVariables] = useState<TemplateVariable[]>(initialTemplate.variables || []);

  const handleAddVariable = () => {
    setVariables([
      ...variables,
      {
        name: '',
        label: '',
        type: 'text',
        required: false,
        placeholder: '',
      },
    ]);
  };

  const handleRemoveVariable = (index: number) => {
    setVariables(variables.filter((_, i) => i !== index));
  };

  const handleVariableChange = (index: number, field: keyof TemplateVariable, value: any) => {
    const updated = [...variables];
    updated[index] = { ...updated[index], [field]: value };
    setVariables(updated);
  };

  const handleSave = async () => {
    if (!canEdit) {
      toast.error('You do not have permission to edit this template');
      return;
    }

    // Validate
    if (!formData.name.trim() || !formData.description.trim() || !formData.prompt.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Validate variables
    for (const variable of variables) {
      if (!variable.name.trim() || !variable.label.trim()) {
        toast.error('All variables must have a name and label');
        return;
      }
      const duplicates = variables.filter(v => v.name === variable.name);
      if (duplicates.length > 1) {
        toast.error(`Duplicate variable name: ${variable.name}`);
        return;
      }
    }

    setIsSaving(true);

    try {
      const response = await fetch(`/api/templates/${initialTemplate.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          variables,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update template');
      }

      toast.success('Template updated successfully!');
      router.refresh();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const contentTypes = [
    'BLOG_POST',
    'SOCIAL_MEDIA',
    'EMAIL',
    'PRODUCT_DESCRIPTION',
    'AD_COPY',
    'VIDEO_SCRIPT',
    'PRESS_RELEASE',
    'SEO_CONTENT',
    'CUSTOM',
  ];

  const categories: { value: TemplateCategory; label: string }[] = [
    { value: 'blog', label: 'Blog & Articles' },
    { value: 'social', label: 'Social Media' },
    { value: 'email', label: 'Email' },
    { value: 'video', label: 'Video Content' },
    { value: 'ecommerce', label: 'E-commerce' },
    { value: 'business', label: 'Business' },
    { value: 'custom', label: 'Custom' },
  ];

  const variableTypes = [
    { value: 'text', label: 'Text' },
    { value: 'textarea', label: 'Long Text' },
    { value: 'number', label: 'Number' },
    { value: 'select', label: 'Dropdown' },
    { value: 'checkbox', label: 'Checkbox' },
    { value: 'multiselect', label: 'Multiple Choice' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                {canEdit ? 'Edit Template' : 'View Template'}
              </CardTitle>
              <CardDescription>
                {canEdit ? 'Modify template settings and variables' : 'Template details'}
              </CardDescription>
            </div>
            {canEdit && (
              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                  </>
                )}
              </Button>
            )}
          </div>
        </CardHeader>
      </Card>

      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">
              Template Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              placeholder="e.g., Client Case Study"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              disabled={!canEdit}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">
              Description <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="description"
              placeholder="What is this template used for?"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              disabled={!canEdit}
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value as TemplateCategory })}
                disabled={!canEdit}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Content Type</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData({ ...formData, type: value })}
                disabled={!canEdit}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {contentTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type.replace(/_/g, ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Prompts */}
      <Card>
        <CardHeader>
          <CardTitle>Prompts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="systemPrompt">System Prompt (Optional)</Label>
            <Textarea
              id="systemPrompt"
              placeholder="e.g., Write compelling case studies that show measurable ROI"
              value={formData.systemPrompt}
              onChange={(e) => setFormData({ ...formData, systemPrompt: e.target.value })}
              disabled={!canEdit}
              rows={3}
            />
            <p className="text-xs text-muted-foreground">
              Instructions for how the AI should write. Leave empty to use workspace brand voice.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="prompt">
              Template Prompt <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="prompt"
              placeholder="Write a case study about {{client_name}} who achieved {{result}} using {{product}}."
              value={formData.prompt}
              onChange={(e) => setFormData({ ...formData, prompt: e.target.value })}
              disabled={!canEdit}
              rows={6}
            />
            <div className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-lg">
              <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-blue-900 dark:text-blue-100">
                Use <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">{'{{variable_name}}'}</code> to insert variables.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Variables */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Variables</CardTitle>
            {canEdit && (
              <Button variant="outline" size="sm" onClick={handleAddVariable}>
                <Plus className="w-4 h-4 mr-2" />
                Add Variable
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {variables.length > 0 ? (
            <div className="space-y-4">
              {variables.map((variable, index) => (
                <div key={index} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Variable {index + 1}</span>
                    {canEdit && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveVariable(index)}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Variable Name</Label>
                      <Input
                        placeholder="e.g., client_name"
                        value={variable.name}
                        onChange={(e) => handleVariableChange(index, 'name', e.target.value)}
                        disabled={!canEdit}
                        className="text-sm"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label className="text-xs">Label</Label>
                      <Input
                        placeholder="e.g., Client Name"
                        value={variable.label}
                        onChange={(e) => handleVariableChange(index, 'label', e.target.value)}
                        disabled={!canEdit}
                        className="text-sm"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label className="text-xs">Type</Label>
                      <Select
                        value={variable.type}
                        onValueChange={(value) => handleVariableChange(index, 'type', value)}
                        disabled={!canEdit}
                      >
                        <SelectTrigger className="text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {variableTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1">
                      <Label className="text-xs">Placeholder</Label>
                      <Input
                        placeholder="Optional"
                        value={variable.placeholder || ''}
                        onChange={(e) => handleVariableChange(index, 'placeholder', e.target.value)}
                        disabled={!canEdit}
                        className="text-sm"
                      />
                    </div>
                  </div>

                  {(variable.type === 'select' || variable.type === 'multiselect') && (
                    <div className="space-y-1">
                      <Label className="text-xs">Options (comma-separated)</Label>
                      <Input
                        placeholder="Option 1, Option 2, Option 3"
                        value={variable.options?.join(', ') || ''}
                        onChange={(e) =>
                          handleVariableChange(
                            index,
                            'options',
                            e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                          )
                        }
                        disabled={!canEdit}
                        className="text-sm"
                      />
                    </div>
                  )}

                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={variable.required}
                      onCheckedChange={(checked) => handleVariableChange(index, 'required', checked)}
                      disabled={!canEdit}
                    />
                    <Label className="text-xs cursor-pointer">Required field</Label>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 border-2 border-dashed rounded-lg">
              <p className="text-sm text-muted-foreground">No variables yet</p>
              {canEdit && (
                <p className="text-xs text-muted-foreground mt-1">
                  Add variables to make your template dynamic
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <Label>Make Public</Label>
              <p className="text-sm text-muted-foreground">
                Share this template with all workspaces
              </p>
            </div>
            <Switch
              checked={formData.isPublic}
              onCheckedChange={(checked) => setFormData({ ...formData, isPublic: checked })}
              disabled={!canEdit}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}