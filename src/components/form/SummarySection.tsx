import { FileText } from 'lucide-react';
import { SectionCard } from '../ui/SectionCard';
import { FormTextarea } from '../ui/FormInput';

const SUGGESTIONS = [
  'Profissional com mais de X anos de experiência em...',
  'Formado em... com forte atuação em...',
  'Habilidades em comunicação, liderança e trabalho em equipe.',
  'Busco oportunidade para crescer profissionalmente em...',
];

const MAX = 600;

interface Props {
  value: string;
  onChange: (val: string) => void;
}

export function SummarySection({ value, onChange }: Props) {
  return (
    <SectionCard title="Resumo Profissional" icon={<FileText size={14} />}>
      <div className="space-y-3">
        <FormTextarea
          label="Resumo"
          placeholder="Descreva seu perfil profissional, principais competências e objetivos..."
          value={value}
          onChange={(e) => onChange(e.target.value.slice(0, MAX))}
          rows={5}
        />
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Sugestões:</span>
          <span className={value.length > MAX * 0.9 ? 'text-amber-500' : ''}>
            {value.length}/{MAX}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => onChange(value ? `${value} ${s}` : s)}
              className="text-xs px-2 py-1 bg-slate-50 border border-slate-200 rounded-md text-slate-500 hover:bg-sky-50 hover:border-sky-300 hover:text-sky-600 transition-colors"
            >
              + {s.slice(0, 30)}...
            </button>
          ))}
        </div>
      </div>
    </SectionCard>
  );
}
