import React from 'react';
import { Plus, Trash2, Copy, ChevronUp, ChevronDown, X, Briefcase, Sparkles, ChevronRight } from 'lucide-react';
import { FormInput } from '../../ui/FormInput';
import { Experience } from '../../../types/resume';
import { BR_STATES } from '../../../lib/constants';
import { AREAS_CONFIG, detectArea, suggestActivitiesForArea } from '../../../lib/aiEngine';

interface Props {
  items: Experience[];
  onAdd: () => void;
  onUpdate: (id: string, field: keyof Experience, value: unknown) => void;
  onUpdateActivity: (expId: string, index: number, value: string) => void;
  onAddActivity: (expId: string) => void;
  onInsertActivity: (expId: string, text: string) => void;
  onRemoveActivity: (expId: string, index: number) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, dir: -1 | 1) => void;
  onDuplicate: (id: string) => void;
}

export function ExperienceStep({
  items, onAdd, onUpdate, onUpdateActivity, onAddActivity, onInsertActivity,
  onRemoveActivity, onRemove, onMove, onDuplicate,
}: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-800">Experiência Profissional</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Adicione suas experiências mais relevantes. A mais recente aparece primeiro.
        </p>
      </div>

      {items.length === 0 && (
        <div className="bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 p-10 text-center">
          <Briefcase size={28} className="text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-400 font-medium">Nenhuma experiência adicionada</p>
          <p className="text-xs text-slate-400 mt-1">Clique abaixo para adicionar sua primeira experiência</p>
        </div>
      )}

      <div className="space-y-4">
        {items.map((exp, idx) => (
          <ExperienceCard
            key={exp.id}
            exp={exp}
            idx={idx}
            total={items.length}
            onUpdate={onUpdate}
            onUpdateActivity={onUpdateActivity}
            onAddActivity={onAddActivity}
            onInsertActivity={onInsertActivity}
            onRemoveActivity={onRemoveActivity}
            onRemove={onRemove}
            onMove={onMove}
            onDuplicate={onDuplicate}
          />
        ))}
      </div>

      <button
        onClick={onAdd}
        className="w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold text-sky-600 border-2 border-dashed border-sky-300 rounded-2xl hover:bg-sky-50 hover:border-sky-400 transition-all"
      >
        <Plus size={16} /> Adicionar experiência
      </button>
    </div>
  );
}

interface CardProps {
  exp: Experience;
  idx: number;
  total: number;
  onUpdate: (id: string, field: keyof Experience, value: unknown) => void;
  onUpdateActivity: (expId: string, index: number, value: string) => void;
  onAddActivity: (expId: string) => void;
  onInsertActivity: (expId: string, text: string) => void;
  onRemoveActivity: (expId: string, index: number) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, dir: -1 | 1) => void;
  onDuplicate: (id: string) => void;
}

function ExperienceCard({ exp, idx, total, onUpdate, onUpdateActivity, onAddActivity, onInsertActivity, onRemoveActivity, onRemove, onMove, onDuplicate }: CardProps) {
  const [open, setOpen] = React.useState(true);
  const [showSuggest, setShowSuggest] = React.useState(false);
  const [selectedArea, setSelectedArea] = React.useState<string | null>(null);

  // Auto-detect area when role changes; clear manual selection
  const detectedArea = React.useMemo(() => detectArea(exp.role), [exp.role]);

  // Active area: manual pick > auto-detected
  const activeAreaKey = selectedArea ?? detectedArea?.key ?? null;

  const suggestions = React.useMemo(
    () => (activeAreaKey ? suggestActivitiesForArea(activeAreaKey, exp.activities) : []),
    [activeAreaKey, exp.activities],
  );

  const alreadyAdded = (text: string) =>
    exp.activities.some((a) => a.trim().toLowerCase() === text.toLowerCase());

  const handleToggleSuggest = () => {
    setShowSuggest((v) => !v);
  };

  const handleAreaClick = (key: string) => {
    // Clicking the active area deselects (falls back to auto-detect)
    if (selectedArea === key) {
      setSelectedArea(null);
    } else {
      setSelectedArea(key);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Card header */}
      <div className="flex items-center gap-3 px-5 py-3.5 bg-slate-50 border-b border-slate-100">
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex-1 text-left flex items-center gap-3 min-w-0"
        >
          <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {idx + 1}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-700 truncate">
              {exp.role || exp.company || `Experiência ${idx + 1}`}
            </p>
            {exp.company && exp.role && (
              <p className="text-xs text-slate-400 truncate">{exp.company}</p>
            )}
          </div>
        </button>
        <div className="flex items-center gap-1 flex-shrink-0">
          <button onClick={() => onMove(exp.id, -1)} disabled={idx === 0} className="p-1 rounded hover:bg-slate-200 text-slate-400 disabled:opacity-30 transition-colors">
            <ChevronUp size={14} />
          </button>
          <button onClick={() => onMove(exp.id, 1)} disabled={idx === total - 1} className="p-1 rounded hover:bg-slate-200 text-slate-400 disabled:opacity-30 transition-colors">
            <ChevronDown size={14} />
          </button>
          <button onClick={() => onDuplicate(exp.id)} className="p-1 rounded hover:bg-slate-200 text-slate-400 transition-colors">
            <Copy size={13} />
          </button>
          <button onClick={() => onRemove(exp.id)} className="p-1 rounded hover:bg-red-100 text-slate-400 hover:text-red-500 transition-colors">
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {open && (
        <div className="px-5 py-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <FormInput label="Empresa *" placeholder="Nome da empresa" value={exp.company}
              onChange={(e) => onUpdate(exp.id, 'company', e.target.value)} />
            <FormInput label="Cargo / Função *" placeholder="Ex: Auxiliar Administrativo" value={exp.role}
              onChange={(e) => { onUpdate(exp.id, 'role', e.target.value); setSelectedArea(null); }} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <FormInput label="Cidade" placeholder="São Paulo" value={exp.city}
              onChange={(e) => onUpdate(exp.id, 'city', e.target.value)} />
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Estado</label>
              <select
                value={exp.state}
                onChange={(e) => onUpdate(exp.id, 'state', e.target.value)}
                className="w-full px-3 py-2 text-sm font-[inherit] bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition-all"
              >
                <option value="">UF</option>
                {BR_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <FormInput label="Data início" type="month" value={exp.startDate}
              onChange={(e) => onUpdate(exp.id, 'startDate', e.target.value)} />
            <FormInput label="Data término" type="month" value={exp.endDate}
              disabled={exp.current} onChange={(e) => onUpdate(exp.id, 'endDate', e.target.value)} />
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={exp.current}
              onChange={(e) => onUpdate(exp.id, 'current', e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-sky-500 focus:ring-sky-400" />
            <span className="text-sm text-slate-600">Trabalho atualmente aqui</span>
          </label>

          {/* Activities */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                Atividades realizadas
              </label>
              {detectedArea && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100">
                  {detectedArea.label} detectado
                </span>
              )}
            </div>

            {exp.activities.map((act, ai) => (
              <div key={ai} className="flex items-center gap-2">
                <span className="text-emerald-500 font-bold text-sm flex-shrink-0">•</span>
                <input
                  value={act}
                  onChange={(e) => onUpdateActivity(exp.id, ai, e.target.value)}
                  placeholder="Descreva uma atividade ou conquista..."
                  className="flex-1 px-3 py-1.5 text-sm font-[inherit] bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition-all"
                />
                {exp.activities.length > 1 && (
                  <button onClick={() => onRemoveActivity(exp.id, ai)}
                    className="p-1 rounded hover:bg-red-100 text-slate-400 hover:text-red-500 transition-colors">
                    <X size={13} />
                  </button>
                )}
              </div>
            ))}

            <div className="flex items-center gap-3 mt-1">
              <button onClick={() => onAddActivity(exp.id)}
                className="flex items-center gap-1.5 text-xs text-sky-600 hover:text-sky-700 font-medium transition-colors">
                <Plus size={12} /> Adicionar atividade
              </button>
              <button
                onClick={handleToggleSuggest}
                className={`flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                  showSuggest
                    ? 'text-amber-600 hover:text-amber-700'
                    : 'text-amber-500 hover:text-amber-600'
                }`}
              >
                <Sparkles size={12} />
                {showSuggest ? 'Ocultar sugestões IA' : 'Sugerir atividades com IA'}
                {!showSuggest && <ChevronRight size={11} />}
              </button>
            </div>

            {/* ── AI suggestion panel ── */}
            {showSuggest && (
              <div className="mt-2 rounded-2xl border border-amber-200 bg-gradient-to-b from-amber-50 to-orange-50 p-4 space-y-3.5">

                {/* Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-amber-400 flex items-center justify-center">
                      <Sparkles size={12} className="text-white" />
                    </div>
                    <p className="text-sm font-bold text-amber-800">Sugestões de Atividades com IA</p>
                  </div>
                  <button
                    onClick={() => setShowSuggest(false)}
                    className="p-1 rounded-lg hover:bg-amber-200 text-amber-400 hover:text-amber-700 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>

                {/* Area / function chips */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-amber-700">
                    Selecione a área ou função:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {AREAS_CONFIG.map((area) => {
                      const isActive = area.key === activeAreaKey;
                      const isDetected = area.key === detectedArea?.key;
                      return (
                        <button
                          key={area.key}
                          onClick={() => handleAreaClick(area.key)}
                          className={`flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full border transition-all ${
                            isActive
                              ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                              : 'bg-white text-amber-700 border-amber-200 hover:bg-amber-100 hover:border-amber-300'
                          }`}
                        >
                          {area.label}
                          {isDetected && !isActive && (
                            <span className="text-[8px] opacity-60 ml-0.5">auto</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {!activeAreaKey && (
                    <p className="text-xs text-amber-600 italic">
                      Preencha o cargo acima ou selecione uma área para ver sugestões personalizadas.
                    </p>
                  )}
                </div>

                {/* Suggestions list */}
                {activeAreaKey && (
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-amber-600 uppercase tracking-wide">
                      Sugestões para {AREAS_CONFIG.find(a => a.key === activeAreaKey)?.label}:
                    </p>
                    {suggestions.length === 0 ? (
                      <div className="flex items-center gap-2 py-2 px-3 bg-emerald-50 border border-emerald-100 rounded-xl">
                        <svg className="w-4 h-4 text-emerald-500 flex-shrink-0" viewBox="0 0 16 16" fill="none">
                          <path d="M3 8l3.5 3.5L13 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <p className="text-xs text-emerald-700 font-medium">
                          Todas as sugestões desta área já foram adicionadas!
                        </p>
                      </div>
                    ) : (
                      <ul className="space-y-1.5">
                        {suggestions.map((s) => {
                          const added = alreadyAdded(s);
                          return (
                            <li key={s} className="flex items-start gap-2.5">
                              <button
                                disabled={added}
                                onClick={() => onInsertActivity(exp.id, s)}
                                className={`flex-shrink-0 mt-0.5 w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                                  added
                                    ? 'bg-emerald-100 text-emerald-500 cursor-default'
                                    : 'bg-amber-300 hover:bg-amber-500 text-amber-800 hover:text-white shadow-sm'
                                }`}
                                title={added ? 'Já adicionado' : 'Adicionar ao currículo'}
                              >
                                {added ? (
                                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                                    <path d="M2 5l2.5 2.5L8 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                  </svg>
                                ) : (
                                  <Plus size={10} />
                                )}
                              </button>
                              <span className={`text-xs leading-relaxed ${added ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                                {s}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                )}

                <p className="text-[10px] text-amber-500 border-t border-amber-100 pt-2">
                  Clique em <strong>+</strong> para adicionar a atividade. Você pode editar o texto depois.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
