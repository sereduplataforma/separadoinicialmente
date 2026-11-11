import { Eye, EyeOff, ChevronUp, ChevronDown, Settings2 } from 'lucide-react';
import { SectionCard } from '../ui/SectionCard';
import { SectionConfig, SectionId } from '../../types/resume';

interface Props {
  sections: SectionConfig[];
  onToggle: (id: SectionId) => void;
  onMove: (id: SectionId, dir: -1 | 1) => void;
}

export function SectionControls({ sections, onToggle, onMove }: Props) {
  const sorted = [...sections].sort((a, b) => a.order - b.order);

  return (
    <SectionCard title="Organizar Seções" icon={<Settings2 size={14} />} accent="bg-slate-600" defaultOpen={false}>
      <p className="text-xs text-slate-400 mb-3">
        Ative/desative e reordene as seções do seu currículo.
      </p>
      <div className="space-y-2">
        {sorted.map((section, idx) => (
          <div
            key={section.id}
            className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border transition-all ${
              section.visible
                ? 'bg-white border-slate-200'
                : 'bg-slate-50 border-slate-100 opacity-60'
            }`}
          >
            <button
              onClick={() => onToggle(section.id)}
              className={`flex-shrink-0 transition-colors ${
                section.visible ? 'text-sky-500 hover:text-sky-600' : 'text-slate-300 hover:text-slate-400'
              }`}
            >
              {section.visible ? <Eye size={15} /> : <EyeOff size={15} />}
            </button>

            <span
              className={`flex-1 text-sm font-medium ${
                section.visible ? 'text-slate-700' : 'text-slate-400'
              }`}
            >
              {section.label}
            </span>

            <div className="flex items-center gap-0.5">
              <button
                onClick={() => onMove(section.id, -1)}
                disabled={idx === 0}
                className="p-1 rounded hover:bg-slate-100 text-slate-400 disabled:opacity-20 transition-colors"
              >
                <ChevronUp size={13} />
              </button>
              <button
                onClick={() => onMove(section.id, 1)}
                disabled={idx === sorted.length - 1}
                className="p-1 rounded hover:bg-slate-100 text-slate-400 disabled:opacity-20 transition-colors"
              >
                <ChevronDown size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
