import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, X, ChevronRight } from 'lucide-react';

interface Suggestion {
  label: string;
  value: string;
}

interface Props {
  title?: string;
  tips: string[];
  suggestions?: Suggestion[];
  onApply?: (value: string) => void;
}

export function FieldHint({ title = 'Dica da IA', tips, suggestions, onApply }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <div ref={ref} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold transition-all ${
          open
            ? 'bg-sky-500 text-white'
            : 'bg-sky-50 text-sky-500 hover:bg-sky-100 border border-sky-200'
        }`}
        title="Ver dicas da IA"
      >
        <Sparkles size={9} />
        IA
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-1.5 z-50 w-72 bg-white border border-sky-200 rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-sky-500 to-sky-400">
            <div className="flex items-center gap-1.5">
              <Sparkles size={11} className="text-white" />
              <span className="text-xs font-bold text-white">{title}</span>
            </div>
            <button onClick={() => setOpen(false)} className="text-white/70 hover:text-white transition-colors">
              <X size={13} />
            </button>
          </div>

          <div className="p-3 space-y-3">
            {/* Tips */}
            {tips.length > 0 && (
              <ul className="space-y-1.5">
                {tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-600 leading-relaxed">
                    <span className="text-sky-400 font-bold flex-shrink-0 mt-0.5">•</span>
                    {tip}
                  </li>
                ))}
              </ul>
            )}

            {/* Clickable suggestions */}
            {suggestions && suggestions.length > 0 && (
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-2">
                  Sugestões — clique para usar:
                </p>
                <div className="space-y-1">
                  {suggestions.map((s, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        onApply?.(s.value);
                        setOpen(false);
                      }}
                      className="w-full text-left flex items-center justify-between gap-2 px-3 py-2 text-xs text-slate-700 bg-slate-50 hover:bg-sky-50 hover:text-sky-700 rounded-xl border border-slate-200 hover:border-sky-200 transition-all group"
                    >
                      <span className="line-clamp-2 leading-relaxed">{s.label}</span>
                      <ChevronRight size={11} className="flex-shrink-0 text-slate-300 group-hover:text-sky-400 transition-colors" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
