import { Globe, Plus, Trash2 } from 'lucide-react';
import { SectionCard } from '../ui/SectionCard';
import { FormInput, FormSelect } from '../ui/FormInput';
import { Language, LANGUAGE_LEVELS, LANGUAGE_LEVEL_PCT } from '../../types/resume';

interface Props {
  items: Language[];
  onAdd: () => void;
  onUpdate: (id: string, field: keyof Language, value: string) => void;
  onRemove: (id: string) => void;
}

const levelOptions = Object.entries(LANGUAGE_LEVELS).map(([v, l]) => ({ value: v, label: l }));

export function LanguagesSection({ items, onAdd, onUpdate, onRemove }: Props) {
  return (
    <SectionCard title="Idiomas" icon={<Globe size={14} />} accent="bg-teal-500">
      <div className="space-y-3">
        {items.length === 0 && (
          <p className="text-sm text-slate-400 text-center py-3">Nenhum idioma adicionado.</p>
        )}

        {items.map((lang) => (
          <div key={lang.id} className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center gap-3">
              <FormInput
                label="Idioma"
                placeholder="Ex: Inglês"
                value={lang.name}
                onChange={(e) => onUpdate(lang.id, 'name', e.target.value)}
              />
              <FormSelect
                label="Nível"
                options={levelOptions}
                value={lang.level}
                onChange={(e) => onUpdate(lang.id, 'level', e.target.value)}
              />
              <div className="flex items-end pb-0.5">
                <button
                  onClick={() => onRemove(lang.id)}
                  className="p-1 rounded hover:bg-red-100 text-slate-400 hover:text-red-500 transition-colors mt-5"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{LANGUAGE_LEVELS[lang.level]}</span>
                <span>{LANGUAGE_LEVEL_PCT[lang.level]}%</span>
              </div>
              <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-500 rounded-full transition-all duration-500"
                  style={{ width: `${LANGUAGE_LEVEL_PCT[lang.level]}%` }}
                />
              </div>
            </div>
          </div>
        ))}

        <button
          onClick={onAdd}
          className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-sky-600 border-2 border-dashed border-sky-300 rounded-xl hover:bg-sky-50 hover:border-sky-400 transition-all"
        >
          <Plus size={15} /> Adicionar idioma
        </button>
      </div>
    </SectionCard>
  );
}
