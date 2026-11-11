import React from 'react';
import { Briefcase, Plus, Trash2, Copy, ChevronUp, ChevronDown, X } from 'lucide-react';
import { SectionCard } from '../ui/SectionCard';
import { FormInput, FormTextarea } from '../ui/FormInput';
import { Experience } from '../../types/resume';

interface Props {
  items: Experience[];
  onAdd: () => void;
  onUpdate: (id: string, field: keyof Experience, value: unknown) => void;
  onUpdateActivity: (expId: string, index: number, value: string) => void;
  onAddActivity: (expId: string) => void;
  onRemoveActivity: (expId: string, index: number) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, dir: -1 | 1) => void;
  onDuplicate: (id: string) => void;
}

export function ExperienceSection({
  items,
  onAdd,
  onUpdate,
  onUpdateActivity,
  onAddActivity,
  onRemoveActivity,
  onRemove,
  onMove,
  onDuplicate,
}: Props) {
  return (
    <SectionCard title="Experiência Profissional" icon={<Briefcase size={14} />} accent="bg-emerald-500">
      <div className="space-y-4">
        {items.length === 0 && (
          <p className="text-sm text-slate-400 text-center py-3">
            Nenhuma experiência adicionada ainda.
          </p>
        )}

        {items.map((exp, idx) => (
          <div
            key={exp.id}
            className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Experiência {idx + 1}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onMove(exp.id, -1)}
                  disabled={idx === 0}
                  className="p-1 rounded hover:bg-slate-200 text-slate-400 disabled:opacity-30 transition-colors"
                >
                  <ChevronUp size={13} />
                </button>
                <button
                  onClick={() => onMove(exp.id, 1)}
                  disabled={idx === items.length - 1}
                  className="p-1 rounded hover:bg-slate-200 text-slate-400 disabled:opacity-30 transition-colors"
                >
                  <ChevronDown size={13} />
                </button>
                <button
                  onClick={() => onDuplicate(exp.id)}
                  className="p-1 rounded hover:bg-slate-200 text-slate-400 transition-colors"
                >
                  <Copy size={13} />
                </button>
                <button
                  onClick={() => onRemove(exp.id)}
                  className="p-1 rounded hover:bg-red-100 text-slate-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormInput
                label="Empresa"
                placeholder="Nome da empresa"
                value={exp.company}
                onChange={(e) => onUpdate(exp.id, 'company', e.target.value)}
              />
              <FormInput
                label="Cargo"
                placeholder="Seu cargo"
                value={exp.role}
                onChange={(e) => onUpdate(exp.id, 'role', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormInput
                label="Cidade"
                placeholder="São Paulo"
                value={exp.city}
                onChange={(e) => onUpdate(exp.id, 'city', e.target.value)}
              />
              <FormInput
                label="Estado"
                placeholder="SP"
                value={exp.state}
                onChange={(e) => onUpdate(exp.id, 'state', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormInput
                label="Data início"
                type="month"
                value={exp.startDate}
                onChange={(e) => onUpdate(exp.id, 'startDate', e.target.value)}
              />
              <FormInput
                label="Data término"
                type="month"
                value={exp.endDate}
                disabled={exp.current}
                onChange={(e) => onUpdate(exp.id, 'endDate', e.target.value)}
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={exp.current}
                onChange={(e) => onUpdate(exp.id, 'current', e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-sky-500 focus:ring-sky-400"
              />
              <span className="text-xs text-slate-600">Trabalho atualmente aqui</span>
            </label>

            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                Atividades
              </label>
              {exp.activities.map((act, ai) => (
                <div key={ai} className="flex items-center gap-2">
                  <span className="text-sky-500 text-sm font-bold flex-shrink-0">•</span>
                  <input
                    value={act}
                    onChange={(e) => onUpdateActivity(exp.id, ai, e.target.value)}
                    placeholder="Descreva uma atividade..."
                    className="flex-1 px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition-all"
                  />
                  {exp.activities.length > 1 && (
                    <button
                      onClick={() => onRemoveActivity(exp.id, ai)}
                      className="p-1 rounded hover:bg-red-100 text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={() => onAddActivity(exp.id)}
                className="flex items-center gap-1.5 text-xs text-sky-600 hover:text-sky-700 font-medium transition-colors mt-1"
              >
                <Plus size={12} /> Adicionar atividade
              </button>
            </div>
          </div>
        ))}

        <button
          onClick={onAdd}
          className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-sky-600 border-2 border-dashed border-sky-300 rounded-xl hover:bg-sky-50 hover:border-sky-400 transition-all"
        >
          <Plus size={15} /> Adicionar experiência
        </button>
      </div>
    </SectionCard>
  );
}
