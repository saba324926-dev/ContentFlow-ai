// src/app/components/templates/TemplateLibrary.tsx

'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Plus, Loader2, TrendingUp } from 'lucide-react';
import TemplateCard from './TemplateCard';
import TemplateForm from './TemplateForm';
import CreateTemplate from './CreateTemplate';
import type { Template } from '@/types/template';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

interface Props {
  workspaceId: string;
}

export default function TemplateLibrary({ workspaceId }: Props) {
  const router = useRouter();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [filteredTemplates, setFilteredTemplates] = useState<Template[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  useEffect(() => {
    fetchTemplates();
  }, [workspaceId]);

  useEffect(() => {
    filterTemplates();
  }, [templates, selectedCategory, searchQuery]);

  const fetchTemplates = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/templates?workspaceId=${workspaceId}`);
      if (response.ok) {
        const data = await response.json();
        setTemplates(data.templates || []);
      }
    } catch (error) {
      console.error('Failed to fetch templates:', error);
      toast.error('Failed to load templates');
    } finally {
      setIsLoading(false);
    }
  };

  const filterTemplates = () => {
    let filtered = templates;

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(t => t.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        t =>
          t.name.toLowerCase().includes(query) ||
          t.description.toLowerCase().includes(query) ||
          t.category.toLowerCase().includes(query)
      );
    }

    setFilteredTemplates(filtered);
  };

  const handleUseTemplate = (template: Template) => {
    setSelectedTemplate(template);
  };

  const handleGenerateContent = async (values: Record<string, any>, title: string) => {
    if (!selectedTemplate) return;

    const response = await fetch('/api/generate-from-template', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        templateId: selectedTemplate.id,
        workspaceId,
        values,
        title,
      }),
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || 'Failed to generate content');
    }

    const data = await response.json();
    
    // Redirect to content page
    router.push(`/dashboard/content/${data.content.id}`);
  };

  const handleDeleteTemplate = async (template: Template) => {
    if (!confirm(`Delete template "${template.name}"?`)) return;

    try {
      const response = await fetch(`/api/templates/${template.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete template');

      toast.success('Template deleted successfully');
      fetchTemplates();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const categories = [
    { value: 'all', label: 'All Templates', icon: '📚' },
    { value: 'blog', label: 'Blog & Articles', icon: '📝' },
    { value: 'social', label: 'Social Media', icon: '📱' },
    { value: 'email', label: 'Email', icon: '✉️' },
    { value: 'video', label: 'Video Content', icon: '🎥' },
    { value: 'ecommerce', label: 'E-commerce', icon: '🛒' },
    { value: 'business', label: 'Business', icon: '💼' },
    { value: 'custom', label: 'Custom', icon: '⭐' },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Template Library</h2>
          <p className="text-muted-foreground">
            Choose from {templates.length} professional templates
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Create Template
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search templates..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Categories */}
      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <TabsList className="w-full justify-start overflow-x-auto">
          {categories.map((category) => (
            <TabsTrigger key={category.value} value={category.value} className="gap-2">
              <span>{category.icon}</span>
              {category.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={selectedCategory} className="mt-6">
          {filteredTemplates.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredTemplates.map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  onUse={handleUseTemplate}
                  onDelete={template.isCustom ? handleDeleteTemplate : undefined}
                  canEdit={template.isCustom}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No templates found</p>
              {searchQuery && (
                <Button
                  variant="link"
                  onClick={() => setSearchQuery('')}
                  className="mt-2"
                >
                  Clear search
                </Button>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Template Form Dialog */}
      {selectedTemplate && (
        <TemplateForm
          template={selectedTemplate}
          open={!!selectedTemplate}
          onClose={() => setSelectedTemplate(null)}
          onGenerate={handleGenerateContent}
          workspaceId={workspaceId}
        />
      )}

      {/* Create Template Dialog */}
      <CreateTemplate
        open={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        onCreated={fetchTemplates}
        workspaceId={workspaceId}
      />
    </div>
  );
}