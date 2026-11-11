import React from 'react';
import { Resume, TemplateId } from '../../types/resume';
import { ModernTemplate } from './ModernTemplate';
import { MinimalTemplate } from './MinimalTemplate';

interface Props {
  resume: Resume;
  scale?: number;
}

const TEMPLATES: Record<TemplateId, React.ComponentType<{ resume: Resume }>> = {
  modern: ModernTemplate,
  minimal: MinimalTemplate,
};

const TEMPLATE_LABELS: Record<TemplateId, string> = {
  modern: 'Moderno',
  minimal: 'Minimalista',
};

export function ResumePreview({ resume }: Props) {
  const Template = TEMPLATES[resume.template] ?? ModernTemplate;

  return (
    <div className="w-full h-full overflow-auto bg-slate-200 p-4">
      <div
        className="mx-auto bg-white shadow-2xl overflow-hidden rounded-sm"
        style={{ width: '210mm', minHeight: '297mm' }}
      >
        <Template resume={resume} />
      </div>
    </div>
  );
}

export { TEMPLATE_LABELS };
