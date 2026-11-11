import { BookOpen, Plus, Trash2 } from 'lucide-react';
import { SectionCard } from '../ui/SectionCard';
import { FormInput } from '../ui/FormInput';
import { Course } from '../../types/resume';

interface Props {
  items: Course[];
  onAdd: () => void;
  onUpdate: (id: string, field: keyof Course, value: string) => void;
  onRemove: (id: string) => void;
}

export function CoursesSection({ items, onAdd, onUpdate, onRemove }: Props) {
  return (
    <SectionCard title="Cursos" icon={<BookOpen size={14} />} accent="bg-amber-500">
      <div className="space-y-4">
        {items.length === 0 && (
          <p className="text-sm text-slate-400 text-center py-3">Nenhum curso adicionado.</p>
        )}

        {items.map((c, idx) => (
          <div key={c.id} className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Curso {idx + 1}
              </span>
              <button
                onClick={() => onRemove(c.id)}
                className="p-1 rounded hover:bg-red-100 text-slate-400 hover:text-red-500 transition-colors"
              >
                <Trash2 size={13} />
              </button>
            </div>

            <FormInput
              label="Nome do curso"
              placeholder="Ex: Excel Avançado"
              value={c.name}
              onChange={(e) => onUpdate(c.id, 'name', e.target.value)}
            />
            <div className="grid grid-cols-2 gap-3">
              <FormInput
                label="Instituição"
                placeholder="Nome da instituição"
                value={c.institution}
                onChange={(e) => onUpdate(c.id, 'institution', e.target.value)}
              />
              <FormInput
                label="Carga horária"
                placeholder="Ex: 40h"
                value={c.hours}
                onChange={(e) => onUpdate(c.id, 'hours', e.target.value)}
              />
            </div>
            <FormInput
              label="Ano"
              placeholder="2024"
              maxLength={4}
              value={c.year}
              onChange={(e) => onUpdate(c.id, 'year', e.target.value)}
            />
          </div>
        ))}

        <button
          onClick={onAdd}
          className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-sky-600 border-2 border-dashed border-sky-300 rounded-xl hover:bg-sky-50 hover:border-sky-400 transition-all"
        >
          <Plus size={15} /> Adicionar curso
        </button>
      </div>
    </SectionCard>
  );
}
