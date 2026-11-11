import { GraduationCap, Plus, Trash2 } from 'lucide-react';
import { SectionCard } from '../ui/SectionCard';
import { FormInput, FormSelect } from '../ui/FormInput';
import { Education, EDUCATION_STATUS } from '../../types/resume';

interface Props {
  items: Education[];
  onAdd: () => void;
  onUpdate: (id: string, field: keyof Education, value: string) => void;
  onRemove: (id: string) => void;
}

const statusOptions = Object.entries(EDUCATION_STATUS).map(([v, l]) => ({ value: v, label: l }));

export function EducationSection({ items, onAdd, onUpdate, onRemove }: Props) {
  return (
    <SectionCard title="Formação Acadêmica" icon={<GraduationCap size={14} />} accent="bg-violet-500">
      <div className="space-y-4">
        {items.length === 0 && (
          <p className="text-sm text-slate-400 text-center py-3">Nenhuma formação adicionada.</p>
        )}

        {items.map((edu, idx) => (
          <div key={edu.id} className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Formação {idx + 1}
              </span>
              <button
                onClick={() => onRemove(edu.id)}
                className="p-1 rounded hover:bg-red-100 text-slate-400 hover:text-red-500 transition-colors"
              >
                <Trash2 size={13} />
              </button>
            </div>

            <FormInput
              label="Instituição"
              placeholder="Nome da instituição"
              value={edu.institution}
              onChange={(e) => onUpdate(edu.id, 'institution', e.target.value)}
            />
            <FormInput
              label="Curso"
              placeholder="Ex: Administração de Empresas"
              value={edu.course}
              onChange={(e) => onUpdate(edu.id, 'course', e.target.value)}
            />
            <FormInput
              label="Cidade"
              placeholder="São Paulo"
              value={edu.city}
              onChange={(e) => onUpdate(edu.id, 'city', e.target.value)}
            />

            <div className="grid grid-cols-3 gap-3">
              <FormInput
                label="Ano início"
                placeholder="2020"
                maxLength={4}
                value={edu.startYear}
                onChange={(e) => onUpdate(edu.id, 'startYear', e.target.value)}
              />
              <FormInput
                label="Ano término"
                placeholder="2024"
                maxLength={4}
                value={edu.endYear}
                onChange={(e) => onUpdate(edu.id, 'endYear', e.target.value)}
              />
              <FormSelect
                label="Status"
                options={statusOptions}
                value={edu.status}
                onChange={(e) => onUpdate(edu.id, 'status', e.target.value)}
              />
            </div>
          </div>
        ))}

        <button
          onClick={onAdd}
          className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-sky-600 border-2 border-dashed border-sky-300 rounded-xl hover:bg-sky-50 hover:border-sky-400 transition-all"
        >
          <Plus size={15} /> Adicionar formação
        </button>
      </div>
    </SectionCard>
  );
}
