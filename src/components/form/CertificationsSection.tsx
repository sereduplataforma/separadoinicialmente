import { Award, Plus, Trash2 } from 'lucide-react';
import { SectionCard } from '../ui/SectionCard';
import { FormInput } from '../ui/FormInput';
import { Certification } from '../../types/resume';

interface Props {
  items: Certification[];
  onAdd: () => void;
  onUpdate: (id: string, field: keyof Certification, value: string) => void;
  onRemove: (id: string) => void;
}

export function CertificationsSection({ items, onAdd, onUpdate, onRemove }: Props) {
  return (
    <SectionCard title="Certificações" icon={<Award size={14} />} accent="bg-rose-500">
      <div className="space-y-4">
        {items.length === 0 && (
          <p className="text-sm text-slate-400 text-center py-3">Nenhuma certificação adicionada.</p>
        )}

        {items.map((c, idx) => (
          <div key={c.id} className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Certificação {idx + 1}
              </span>
              <button
                onClick={() => onRemove(c.id)}
                className="p-1 rounded hover:bg-red-100 text-slate-400 hover:text-red-500 transition-colors"
              >
                <Trash2 size={13} />
              </button>
            </div>

            <FormInput
              label="Nome"
              placeholder="Ex: AWS Solutions Architect"
              value={c.name}
              onChange={(e) => onUpdate(c.id, 'name', e.target.value)}
            />
            <div className="grid grid-cols-2 gap-3">
              <FormInput
                label="Instituição"
                placeholder="Ex: Amazon"
                value={c.institution}
                onChange={(e) => onUpdate(c.id, 'institution', e.target.value)}
              />
              <FormInput
                label="Ano"
                placeholder="2024"
                maxLength={4}
                value={c.year}
                onChange={(e) => onUpdate(c.id, 'year', e.target.value)}
              />
            </div>
          </div>
        ))}

        <button
          onClick={onAdd}
          className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-sky-600 border-2 border-dashed border-sky-300 rounded-xl hover:bg-sky-50 hover:border-sky-400 transition-all"
        >
          <Plus size={15} /> Adicionar certificação
        </button>
      </div>
    </SectionCard>
  );
}
