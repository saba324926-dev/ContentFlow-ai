'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Eye, Edit, Trash2, TrendingUp } from 'lucide-react';
import type { Template } from '@/types/template';
import { useRouter } from 'next/navigation';

interface Props {
  template: Template;
  onUse: (template: Template) => void;
  onDelete?: (template: Template) => void;
  canEdit?: boolean;
}

export default function TemplateCard({ template, onUse, onDelete, canEdit }: Props) {
  const router = useRouter();

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      blog: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      social: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      email: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      video: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      ecommerce: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      business: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
      custom: 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
    };
    return colors[category] || colors.custom;
  };

  const handleEdit = () => {
    router.push(`/dashboard/templates/${template.id}`);
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-4 h-4 text-primary" />
              <CardTitle className="text-lg">{template.name}</CardTitle>
            </div>
            <CardDescription className="line-clamp-2">
              {template.description}
            </CardDescription>
          </div>
          {template.isCustom && (
            <Badge variant="outline" className="ml-2">
              Custom
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge className={getCategoryColor(template.category)}>
            {template.category}
          </Badge>
          {template.usageCount > 0 && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <TrendingUp className="w-3 h-3" />
              {template.usageCount} uses
            </div>
          )}
        </div>

        {template.variables && template.variables.length > 0 && (
          <div className="text-sm text-muted-foreground">
            {template.variables.length} variable{template.variables.length !== 1 ? 's' : ''}
          </div>
        )}

        <div className="flex gap-2">
          <Button onClick={() => onUse(template)} className="flex-1">
            <Eye className="w-4 h-4 mr-2" />
            Use Template
          </Button>
          
          {canEdit && (
            <Button variant="outline" size="icon" onClick={handleEdit}>
              <Edit className="w-4 h-4" />
            </Button>
          )}
          
          {canEdit && onDelete && (
            <Button variant="outline" size="icon" onClick={() => onDelete(template)}>
              <Trash2 className="w-4 h-4 text-destructive" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}