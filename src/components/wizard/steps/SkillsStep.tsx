import React, { useState } from 'react';
import { Plus, Trash2, X, Zap, Globe } from 'lucide-react';
import { Language, LANGUAGE_LEVELS, LANGUAGE_LEVEL_PCT } from '../../../types/resume';
import { SKILL_SUGGESTIONS, COMMON_LANGUAGES } from '../../../lib/constants';

interface Props {
  skills: string[];
  languages: Language[];
  onAddSkill: (s: string) => void;
  onRemoveSkill: (s: string) => void;
  onAddLanguage: () => void;
  onUpdateLanguage: (id: string, field: keyof Language, value: string) => void;
  onRemoveLanguage: (id: string) => void;
}

const levelOptions = Object.entries(LANGUAGE_LEVELS).map(([v, l]) => ({ value: v, label: l }));

export function SkillsStep({
  skills, languages,
  onAddSkill, onRemoveSkill,
  onAddLanguage, onUpdateLanguage, onRemoveLanguage,
}: Props) {
  const [skillInput, setSkillInput] = useState('');

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === 'Enter' || e.key === ',') && skillInput.trim()) {
      e.preventDefault();
      onAddSkill(skillInput.trim());
      setSkillInput('');
    }
    if (e.key === 'Backspace' && !skillInput && skills.length > 0) {
      onRemoveSkill(skills[skills.length - 1]);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-800">Habilidades e Idiomas</h2>
        <p className="text-sm text-slate-500 mt-0.5">Liste suas principais competências técnicas e interpessoais.</p>
      </div>

      {/* Skills */}
      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-sky-500 flex items-center justify-center text-white">
            <Zap size={13} />
          </div>
          <h3 className="text-sm font-bold text-slate-700">Habilidades</h3>
        </div>

        {/* Tag input */}
        <div
          className="min-h-[52px] w-full flex flex-wrap gap-2 px-3 py-2 bg-white border border-slate-200 rounded-xl focus-within:ring-2 focus-within:ring-sky-400 focus-within:border-transparent transition-all cursor-text"
          onClick={(e) => (e.currentTarget.querySelector('input') as HTMLInputElement)?.focus()}
        >
          {skills.map((s) => (
            <span key={s} className="inline-flex items-center gap-1 px-2.5 py-1 bg-sky-100 text-sky-700 text-xs font-medium rounded-full">
              {s}
              <button onClick={(e) => { e.stopPropagation(); onRemoveSkill(s); }} className="hover:text-sky-900 transition-colors ml-0.5">
                <X size={11} />
              </button>
            </span>
          ))}
          <input
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={skills.length === 0 ? 'Digite e pressione Enter...' : ''}
            className="flex-1 min-w-[140px] text-sm outline-none bg-transparent text-slate-800 placeholder-slate-400"
          />
        </div>
        <p className="text-xs text-slate-400">Pressione Enter ou vírgula para adicionar cada habilidade</p>

        {/* Quick suggestions */}
        <div>
          <p className="text-xs font-semibold text-slate-500 mb-2">Clique para adicionar rapidamente:</p>
          <div className="flex flex-wrap gap-1.5">
            {SKILL_SUGGESTIONS.filter((s) => !skills.includes(s)).map((s) => (
              <button
                key={s}
                onClick={() => onAddSkill(s)}
                className="text-xs px-2.5 py-1 bg-white border border-slate-200 rounded-full text-slate-600 hover:bg-sky-50 hover:border-sky-300 hover:text-sky-600 transition-all"
              >
                + {s}
              </button>
            ))}
          </div>
        </div>

        {skills.length > 0 && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
            <p className="text-xs text-emerald-700 font-medium">{skills.length} habilidade(s) adicionada(s)</p>
          </div>
        )}
      </div>

      {/* Languages */}
      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-teal-500 flex items-center justify-center text-white">
            <Globe size={13} />
          </div>
          <h3 className="text-sm font-bold text-slate-700">Idiomas</h3>
        </div>

        {languages.length === 0 && (
          <p className="text-sm text-slate-400 text-center py-3">Nenhum idioma adicionado ainda.</p>
        )}

        <div className="space-y-3">
          {languages.map((lang) => (
            <div key={lang.id} className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-start gap-3">
                {/* Language select */}
                <div className="flex-1 flex flex-col gap-1">
                  <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Idioma</label>
                  <select
                    value={COMMON_LANGUAGES.includes(lang.name) ? lang.name : '__custom__'}
                    onChange={(e) => {
                      if (e.target.value !== '__custom__') onUpdateLanguage(lang.id, 'name', e.target.value);
                    }}
                    className="w-full px-3 py-2 text-sm font-[inherit] bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition-all"
                  >
                    <option value="">Selecione</option>
                    {COMMON_LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
                    <option value="__custom__">Outro...</option>
                  </select>
                  {!COMMON_LANGUAGES.includes(lang.name) && (
                    <input
                      value={lang.name}
                      onChange={(e) => onUpdateLanguage(lang.id, 'name', e.target.value)}
                      placeholder="Digite o idioma"
                      className="mt-1 w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition-all"
                    />
                  )}
                </div>

                {/* Level select */}
                <div className="flex-1 flex flex-col gap-1">
                  <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Nível</label>
                  <select
                    value={lang.level}
                    onChange={(e) => onUpdateLanguage(lang.id, 'level', e.target.value)}
                    className="w-full px-3 py-2 text-sm font-[inherit] bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition-all"
                  >
                    {levelOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>

                <button
                  onClick={() => onRemoveLanguage(lang.id)}
                  className="p-1.5 rounded-lg hover:bg-red-100 text-slate-400 hover:text-red-500 transition-colors mt-5"
                >
                  <Trash2 size={13} />
                </button>
              </div>

              {/* Level bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>{LANGUAGE_LEVELS[lang.level]}</span>
                  <span>{LANGUAGE_LEVEL_PCT[lang.level]}%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-teal-500 rounded-full transition-all duration-500"
                    style={{ width: `${LANGUAGE_LEVEL_PCT[lang.level]}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={onAddLanguage}
          className="w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold text-teal-600 border-2 border-dashed border-teal-300 rounded-2xl hover:bg-teal-50 transition-all"
        >
          <Plus size={15} /> Adicionar idioma
        </button>
      </div>
    </div>
  );
}
