import React from 'react';
import {
  CheckCircle, AlertCircle, User, FileText, Briefcase,
  GraduationCap, Zap, Globe, Info, LayoutTemplate, Settings2,
  Eye, EyeOff, ChevronUp, ChevronDown, Download, Printer, Share2,
} from 'lucide-react';
import { FormTextarea, FormInput } from '../../ui/FormInput';
import { Resume, TemplateId, SectionConfig, SectionId, SocialLinks } from '../../../types/resume';
import { TEMPLATE_LABELS } from '../../preview/ResumePreview';

interface Props {
  resume: Resume;
  onUpdateAdditional: (v: string) => void;
  onUpdateSocial: (field: keyof SocialLinks, v: string) => void;
  onToggleSection: (id: SectionId) => void;
  onMoveSection: (id: SectionId, dir: -1 | 1) => void;
  onSetTemplate: (t: TemplateId) => void;
  onGoToStep: (step: number) => void;
  onExportPDF: () => void;
  onPrint: () => void;
  onShare: () => void;
  exporting: boolean;
}

function StatusBadge({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
      ok ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
    }`}>
      {ok ? <CheckCircle size={10} /> : <AlertCircle size={10} />}
      {label}
    </span>
  );
}

function ReviewCard({
  icon, title, status, step, onEdit, children,
}: {
  icon: React.ReactNode;
  title: string;
  status: boolean;
  step: number;
  onEdit: (s: number) => void;
  children: React.ReactNode;
}) {
  return (
    <div className={`rounded-2xl border p-4 space-y-3 ${status ? 'border-slate-200 bg-white' : 'border-amber-200 bg-amber-50'}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={status ? 'text-sky-500' : 'text-amber-500'}>{icon}</span>
          <span className="text-sm font-bold text-slate-700">{title}</span>
          <StatusBadge ok={status} label={status ? 'Preenchido' : 'Incompleto'} />
        </div>
        <button
          onClick={() => onEdit(step)}
          className="text-xs font-semibold text-sky-600 hover:text-sky-700 transition-colors px-3 py-1 rounded-lg hover:bg-sky-50"
        >
          Editar
        </button>
      </div>
      <div className="text-xs text-slate-500 leading-relaxed">{children}</div>
    </div>
  );
}

export function ReviewStep({
  resume, onUpdateAdditional, onUpdateSocial,
  onToggleSection, onMoveSection, onSetTemplate,
  onGoToStep, onExportPDF, onPrint, onShare, exporting,
}: Props) {
  const pi = resume.personalInfo;
  const sorted = [...resume.sections].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-800">Revisão Final</h2>
        <p className="text-sm text-slate-500 mt-0.5">Revise, ajuste e exporte seu currículo.</p>
      </div>

      {/* Summary cards */}
      <div className="space-y-3">
        <ReviewCard
          icon={<User size={15} />}
          title="Dados Pessoais"
          status={!!(pi.name && pi.email && pi.phone)}
          step={1}
          onEdit={onGoToStep}
        >
          {pi.name && <p className="font-medium text-slate-700">{pi.name}</p>}
          <p>{[pi.jobTitle, pi.email, pi.phone].filter(Boolean).join(' · ')}</p>
          {(pi.city || pi.state) && <p>{[pi.city, pi.state].filter(Boolean).join(', ')}</p>}
          {!pi.name && <p className="text-amber-600">Nome não preenchido</p>}
        </ReviewCard>

        <ReviewCard
          icon={<FileText size={15} />}
          title="Resumo"
          status={resume.summary.length > 30}
          step={2}
          onEdit={onGoToStep}
        >
          {resume.summary
            ? <p className="line-clamp-3 leading-relaxed">{resume.summary}</p>
            : <p className="text-amber-600">Resumo não adicionado</p>
          }
        </ReviewCard>

        <ReviewCard
          icon={<Briefcase size={15} />}
          title="Experiência"
          status={resume.experience.length > 0}
          step={3}
          onEdit={onGoToStep}
        >
          {resume.experience.length > 0
            ? resume.experience.map((e) => (
                <p key={e.id}>{e.role || '—'} — {e.company}</p>
              ))
            : <p className="text-amber-600">Nenhuma experiência adicionada</p>
          }
        </ReviewCard>

        <ReviewCard
          icon={<GraduationCap size={15} />}
          title="Formação"
          status={resume.education.length > 0}
          step={4}
          onEdit={onGoToStep}
        >
          {resume.education.length > 0
            ? resume.education.map((e) => (
                <p key={e.id}>{e.course || '—'} — {e.institution}</p>
              ))
            : <p className="text-amber-600">Nenhuma formação adicionada</p>
          }
        </ReviewCard>

        <ReviewCard
          icon={<Zap size={15} />}
          title="Habilidades e Idiomas"
          status={resume.skills.length >= 3 || resume.languages.length >= 1}
          step={5}
          onEdit={onGoToStep}
        >
          {resume.skills.length > 0 && <p><strong>Habilidades:</strong> {resume.skills.slice(0, 6).join(', ')}{resume.skills.length > 6 ? '...' : ''}</p>}
          {resume.languages.length > 0 && <p><strong>Idiomas:</strong> {resume.languages.map((l) => l.name).join(', ')}</p>}
          {resume.skills.length === 0 && resume.languages.length === 0 && <p className="text-amber-600">Nenhuma habilidade ou idioma</p>}
        </ReviewCard>
      </div>

      {/* Additional info */}
      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-slate-500 flex items-center justify-center text-white"><Info size={13} /></div>
          <h3 className="text-sm font-bold text-slate-700">Informações Adicionais</h3>
        </div>
        <FormTextarea
          placeholder="Ex: disponibilidade para viagens, veículo próprio, CLT ou PJ..."
          value={resume.additionalInfo}
          onChange={(e) => onUpdateAdditional(e.target.value)}
          rows={3}
        />
      </div>

      {/* Social links */}
      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-500 flex items-center justify-center text-white"><Globe size={13} /></div>
          <h3 className="text-sm font-bold text-slate-700">Redes Sociais</h3>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <FormInput label="GitHub" placeholder="github.com/usuario" value={resume.socialLinks.github}
            onChange={(e) => onUpdateSocial('github', e.target.value)} />
          <FormInput label="Behance" placeholder="behance.net/usuario" value={resume.socialLinks.behance}
            onChange={(e) => onUpdateSocial('behance', e.target.value)} />
          <FormInput label="Instagram" placeholder="@instagram" value={resume.socialLinks.instagram}
            onChange={(e) => onUpdateSocial('instagram', e.target.value)} />
          <FormInput label="Site" placeholder="meusite.com" value={resume.socialLinks.website}
            onChange={(e) => onUpdateSocial('website', e.target.value)} />
        </div>
      </div>

      {/* Template selector */}
      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-sky-500 flex items-center justify-center text-white"><LayoutTemplate size={13} /></div>
          <h3 className="text-sm font-bold text-slate-700">Modelo Visual</h3>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {(Object.entries(TEMPLATE_LABELS) as [TemplateId, string][]).map(([id, label]) => (
            <button
              key={id}
              onClick={() => onSetTemplate(id)}
              className={`px-4 py-3 rounded-xl text-sm font-medium transition-all border-2 ${
                resume.template === id
                  ? 'bg-sky-500 text-white border-sky-500 shadow-md shadow-sky-200'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-sky-300 hover:text-sky-600'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Section controls */}
      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-slate-600 flex items-center justify-center text-white"><Settings2 size={13} /></div>
          <h3 className="text-sm font-bold text-slate-700">Organizar Seções</h3>
        </div>
        <div className="space-y-1.5">
          {sorted.map((section, idx) => (
            <div key={section.id} className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border transition-all ${section.visible ? 'bg-white border-slate-200' : 'bg-slate-100 border-slate-100 opacity-60'}`}>
              <button onClick={() => onToggleSection(section.id)} className={`transition-colors ${section.visible ? 'text-sky-500' : 'text-slate-300'}`}>
                {section.visible ? <Eye size={14} /> : <EyeOff size={14} />}
              </button>
              <span className={`flex-1 text-xs font-medium ${section.visible ? 'text-slate-700' : 'text-slate-400'}`}>{section.label}</span>
              <div className="flex gap-0.5">
                <button onClick={() => onMoveSection(section.id, -1)} disabled={idx === 0} className="p-1 rounded hover:bg-slate-200 text-slate-400 disabled:opacity-20 transition-colors">
                  <ChevronUp size={12} />
                </button>
                <button onClick={() => onMoveSection(section.id, 1)} disabled={idx === sorted.length - 1} className="p-1 rounded hover:bg-slate-200 text-slate-400 disabled:opacity-20 transition-colors">
                  <ChevronDown size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Export actions */}
      <div className="bg-slate-800 rounded-2xl p-5 space-y-3">
        <h3 className="text-sm font-bold text-white">Exportar currículo</h3>
        <div className="grid grid-cols-1 gap-2">
          <button
            onClick={onExportPDF}
            disabled={exporting}
            className="flex items-center justify-center gap-2 py-3 text-sm font-bold text-white bg-sky-500 hover:bg-sky-400 disabled:opacity-60 rounded-xl transition-all"
          >
            <Download size={15} />
            {exporting ? 'Gerando PDF...' : 'Baixar PDF'}
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={onPrint}
              className="flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-slate-300 bg-slate-700 hover:bg-slate-600 rounded-xl transition-colors">
              <Printer size={14} /> Imprimir
            </button>
            <button onClick={onShare}
              className="flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-slate-300 bg-slate-700 hover:bg-slate-600 rounded-xl transition-colors">
              <Share2 size={14} /> Compartilhar
            </button>
          </div>
        </div>
      </div>

      <div className="h-4" />
    </div>
  );
}
