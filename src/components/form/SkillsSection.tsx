import React, { useState } from 'react';
import { Zap, X } from 'lucide-react';
import { SectionCard } from '../ui/SectionCard';

interface Props {
  skills: string[];
  onAdd: (skill: string) => void;
  onRemove: (skill: string) => void;
}

const SUGGESTIONS = [
  'Comunicação', 'Liderança', 'Excel', 'Power BI', 'Word', 'Photoshop',
  'Canva', 'Atendimento ao cliente', 'Trabalho em equipe', 'Proatividade',
  'Python', 'SQL', 'JavaScript', 'Gestão de projetos',
];

export function SkillsSection({ skills, onAdd, onRemove }: Props) {
  const [input, setInput] = useState('');

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === 'Enter' || e.key === ',') && input.trim()) {
      e.preventDefault();
      onAdd(input.trim());
      setInput('');
    }
    if (e.key === 'Backspace' && !input && skills.length > 0) {
      onRemove(skills[skills.length - 1]);
    }
  };

  const addSuggestion = (s: string) => {
    if (!skills.includes(s)) onAdd(s);
  };

  return (
    <SectionCard title="Habilidades" icon={<Zap size={14} />} accent="bg-sky-500">
      <div className="space-y-3">
        <div
          className="min-h-[44px] w-full flex flex-wrap gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg focus-within:ring-2 focus-within:ring-sky-400 focus-within:border-transparent transition-all cursor-text"
          onClick={(e) => {
            const input = (e.currentTarget.querySelector('input') as HTMLInputElement | null);
            input?.focus();
          }}
        >
          {skills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-sky-100 text-sky-700 text-xs font-medium rounded-full"
            >
              {skill}
              <button
                onClick={(e) => { e.stopPropagation(); onRemove(skill); }}
                className="hover:text-sky-900 transition-colors"
              >
                <X size={11} />
              </button>
            </span>
          ))}
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={skills.length === 0 ? 'Digite uma habilidade e pressione Enter...' : ''}
            className="flex-1 min-w-[120px] text-sm outline-none bg-transparent text-slate-800 placeholder-slate-400"
          />
        </div>

        <p className="text-xs text-slate-400">Pressione Enter ou vírgula para adicionar.</p>

        <div>
          <p className="text-xs font-medium text-slate-500 mb-2">Sugestões rápidas:</p>
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTIONS.filter((s) => !skills.includes(s)).map((s) => (
              <button
                key={s}
                onClick={() => addSuggestion(s)}
                className="text-xs px-2 py-1 bg-slate-50 border border-slate-200 rounded-full text-slate-500 hover:bg-sky-50 hover:border-sky-300 hover:text-sky-600 transition-colors"
              >
                + {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </SectionCard>
  );
}
