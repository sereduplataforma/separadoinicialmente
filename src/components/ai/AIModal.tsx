import React, { useState } from 'react';
import { X, Copy, Check, Download } from 'lucide-react';

interface Props {
  title: string;
  content: string;
  onClose: () => void;
  onApply?: (text: string) => void;
  applyLabel?: string;
  tabs?: { label: string; content: string }[];
}

export function AIModal({ title, content, onClose, onApply, applyLabel, tabs }: Props) {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const displayed = tabs ? tabs[activeTab].content : content;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(displayed).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-lg">✨</span>
            <h2 className="font-bold text-slate-800">{title}</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Tabs */}
        {tabs && (
          <div className="flex gap-1 px-6 pt-4">
            {tabs.map((tab, idx) => (
              <button
                key={tab.label}
                onClick={() => setActiveTab(idx)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  activeTab === idx ? 'bg-sky-500 text-white' : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-4">
            <pre className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap font-sans">
              {displayed}
            </pre>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 gap-3">
          <button
            onClick={handleCopy}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
              copied ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copiado!' : 'Copiar texto'}
          </button>

          <div className="flex gap-2">
            <button onClick={onClose} className="px-4 py-2 text-sm text-slate-500 hover:text-slate-700 transition-colors">
              Fechar
            </button>
            {onApply && (
              <button
                onClick={() => { onApply(displayed); onClose(); }}
                className="flex items-center gap-2 px-5 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm shadow-sky-200"
              >
                <Check size={14} />
                {applyLabel ?? 'Aplicar'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
