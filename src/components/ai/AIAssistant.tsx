import React, { useState, useMemo } from 'react';
import {
  Sparkles, ChevronRight, ChevronDown, X, AlertCircle,
  AlertTriangle, Lightbulb, CheckCircle2, Target, Zap,
  FileText, MessageSquare, Send, TrendingUp, Info,
} from 'lucide-react';
import {
  analyzeResume, suggestSkillsForTitle, improveSummary,
  rewriteExperienceActivities, generateCoverLetter,
  generateWhatsAppMessage, generateEmailMessage, extractKeywords,
  reviewBeforePDF, Suggestion,
} from '../../lib/aiEngine';
import { Resume } from '../../types/resume';
import { AIModal } from './AIModal';

// ─── Score ring ────────────────────────────────────────────────────────────────

function ScoreRing({ score, grade }: { score: number; grade: string }) {
  const R = 38;
  const circ = 2 * Math.PI * R;
  const offset = circ - (score / 100) * circ;
  const color =
    score >= 80 ? '#10b981' :
    score >= 60 ? '#0ea5e9' :
    score >= 40 ? '#f59e0b' : '#ef4444';

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width="100" height="100" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={R} fill="none" stroke="#e2e8f0" strokeWidth="7" />
        <circle
          cx="50" cy="50" r={R} fill="none"
          stroke={color} strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 50 50)"
          style={{ transition: 'stroke-dashoffset 0.9s ease, stroke 0.4s ease' }}
        />
        <text x="50" y="45" textAnchor="middle" fontSize="20" fontWeight="800" fill={color}>{score}</text>
        <text x="50" y="60" textAnchor="middle" fontSize="9" fill="#94a3b8">pontos</text>
      </svg>
      <span style={{ color }} className="text-xs font-bold">{grade}</span>
    </div>
  );
}

// ─── ATS Badge ─────────────────────────────────────────────────────────────────

function ATSBadge({ level, score }: { level: string; score: number }) {
  const map: Record<string, { color: string; bg: string; bar: string }> = {
    'Baixo':     { color: 'text-red-600',    bg: 'bg-red-50 border-red-200',   bar: 'bg-red-400' },
    'Médio':     { color: 'text-amber-600',  bg: 'bg-amber-50 border-amber-200', bar: 'bg-amber-400' },
    'Alto':      { color: 'text-sky-600',    bg: 'bg-sky-50 border-sky-200',   bar: 'bg-sky-500' },
    'Excelente': { color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200', bar: 'bg-emerald-500' },
  };
  const { color, bg, bar } = map[level] ?? map['Baixo'];

  return (
    <div className={`rounded-xl border p-3 ${bg}`}>
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <Target size={13} className={color} />
          <span className="text-xs font-bold text-slate-600">Compatibilidade ATS</span>
        </div>
        <span className={`text-xs font-bold ${color}`}>{level}</span>
      </div>
      <div className="h-2 bg-white/60 rounded-full overflow-hidden border border-white/50">
        <div
          className={`h-full rounded-full ${bar} transition-all duration-700`}
          style={{ width: `${score}%` }}
        />
      </div>
      <p className="text-xs text-slate-500 mt-1.5">
        {level === 'Baixo' && 'Preencha mais campos para melhorar a leitura pelos sistemas ATS.'}
        {level === 'Médio' && 'Adicione mais habilidades e uma descrição detalhada de experiências.'}
        {level === 'Alto' && 'Bom! Adicione palavras-chave da vaga para maximizar a aprovação.'}
        {level === 'Excelente' && 'Seu currículo passa com facilidade pelos filtros automáticos!'}
      </p>
    </div>
  );
}

// ─── Suggestion card ───────────────────────────────────────────────────────────

function SuggestionCard({ s, onStepClick }: { s: Suggestion; onStepClick: (step: number) => void }) {
  const icons: Record<Suggestion['type'], React.ReactNode> = {
    error:   <AlertCircle size={13} className="text-red-500 flex-shrink-0 mt-0.5" />,
    warning: <AlertTriangle size={13} className="text-amber-500 flex-shrink-0 mt-0.5" />,
    tip:     <Lightbulb size={13} className="text-sky-500 flex-shrink-0 mt-0.5" />,
    success: <CheckCircle2 size={13} className="text-emerald-500 flex-shrink-0 mt-0.5" />,
  };

  return (
    <div className={`flex items-start gap-2.5 px-3 py-2.5 rounded-xl transition-all cursor-default ${
      s.type === 'error' ? 'bg-red-50 border border-red-100' :
      s.type === 'warning' ? 'bg-amber-50 border border-amber-100' :
      'bg-sky-50 border border-sky-100'
    }`}>
      {icons[s.type]}
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-slate-700 leading-tight">{s.message}</p>
        {s.detail && <p className="text-xs text-slate-500 mt-0.5 leading-tight">{s.detail}</p>}
        {s.step && (
          <button
            onClick={() => onStepClick(s.step!)}
            className="mt-1 text-xs font-medium text-sky-600 hover:text-sky-700 flex items-center gap-0.5 transition-colors"
          >
            Corrigir <ChevronRight size={11} />
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Breakdown mini bars ───────────────────────────────────────────────────────

function BreakdownBars({ breakdown, maxes }: { breakdown: Record<string, number>; maxes: Record<string, number> }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 transition-colors"
      >
        <TrendingUp size={11} />
        Ver detalhes
        {open ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
      </button>
      {open && (
        <div className="mt-2 space-y-1.5">
          {Object.entries(breakdown).map(([k, v]) => {
            const max = maxes[k] ?? 25;
            const pct = Math.round((v / max) * 100);
            return (
              <div key={k}>
                <div className="flex justify-between text-xs text-slate-500 mb-0.5">
                  <span>{k}</span>
                  <span>{v}/{max}</span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${pct >= 80 ? 'bg-emerald-400' : pct >= 50 ? 'bg-sky-400' : 'bg-amber-400'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────

type ModalType =
  | 'improve-summary'
  | 'rewrite-exp'
  | 'suggest-skills'
  | 'cover-letter'
  | 'whatsapp'
  | 'email'
  | 'job-adapt'
  | 'pre-pdf'
  | null;

interface Props {
  resume: Resume;
  onGoToStep: (step: number) => void;
  onApplySummary: (text: string) => void;
  onApplySkills: (skills: string[]) => void;
  onApplyActivities: (rewrites: { id: string; activities: string[] }[]) => void;
}

export function AIAssistant({ resume, onGoToStep, onApplySummary, onApplySkills, onApplyActivities }: Props) {
  const [modalType, setModalType] = useState<ModalType>(null);
  const [jobDesc, setJobDesc] = useState('');
  const [showJobInput, setShowJobInput] = useState(false);
  const [showStrengths, setShowStrengths] = useState(false);

  const analysis = useMemo(() => analyzeResume(resume), [resume]);

  const maxes: Record<string, number> = {
    'Dados Pessoais': 25,
    'Resumo': 20,
    'Experiência': 25,
    'Formação': 15,
    'Habilidades': 10,
    'Idiomas': 5,
  };

  // ── Modal content generators ────────────────────────────────────────────────

  const getSuggestedSkills = () =>
    suggestSkillsForTitle(resume.personalInfo.jobTitle, resume.skills);

  const getModalContent = (): { title: string; content?: string; tabs?: { label: string; content: string }[]; apply?: () => void; applyLabel?: string } | null => {
    switch (modalType) {
      case 'improve-summary':
        return {
          title: 'Resumo Profissional Melhorado',
          content: improveSummary(resume),
          apply: () => onApplySummary(improveSummary(resume)),
          applyLabel: 'Aplicar resumo',
        };
      case 'rewrite-exp': {
        const rewrites = rewriteExperienceActivities(resume);
        const text = rewrites.map((r) => {
          const exp = resume.experience.find((e) => e.id === r.id);
          return `${exp?.role ?? ''} — ${exp?.company ?? ''}\n${r.activities.filter(Boolean).map((a) => `• ${a}`).join('\n')}`;
        }).join('\n\n');
        return {
          title: 'Experiências Reescritas',
          content: text.trim() || 'Adicione atividades às experiências primeiro.',
          apply: () => onApplyActivities(rewrites),
          applyLabel: 'Aplicar todas',
        };
      }
      case 'suggest-skills': {
        const skills = getSuggestedSkills();
        return {
          title: 'Habilidades Sugeridas para o seu Cargo',
          content: skills.length > 0
            ? `Para a posição de "${resume.personalInfo.jobTitle || 'seu cargo'}", recomendo adicionar:\n\n${skills.map((s) => `• ${s}`).join('\n')}\n\nClique em "Aplicar" para adicionar todas ao seu currículo.`
            : 'Informe o cargo desejado para receber sugestões personalizadas.',
          apply: skills.length > 0 ? () => onApplySkills(skills) : undefined,
          applyLabel: `Adicionar ${getSuggestedSkills().length} habilidades`,
        };
      }
      case 'cover-letter':
        return {
          title: 'Carta de Apresentação',
          content: generateCoverLetter(resume, jobDesc),
          applyLabel: undefined,
        };
      case 'whatsapp':
      case 'email':
        return {
          title: 'Mensagem para Recrutador',
          tabs: [
            { label: 'WhatsApp', content: generateWhatsAppMessage(resume, jobDesc) },
            { label: 'E-mail', content: generateEmailMessage(resume, jobDesc) },
          ],
        };
      case 'job-adapt': {
        const keywords = extractKeywords(jobDesc, resume.skills);
        return {
          title: 'Palavras-chave Identificadas na Vaga',
          content: keywords.length > 0
            ? `Encontrei ${keywords.length} palavra(s)-chave na descrição da vaga:\n\n${keywords.map((k) => `• ${k}`).join('\n')}\n\nClique em "Aplicar" para adicioná-las às suas habilidades.`
            : 'Nenhuma palavra-chave reconhecida. Tente descrever melhor a vaga ou adicione as habilidades manualmente.',
          apply: keywords.length > 0 ? () => onApplySkills(keywords) : undefined,
          applyLabel: keywords.length > 0 ? `Adicionar ${keywords.length} palavras-chave` : undefined,
        };
      }
      case 'pre-pdf': {
        const review = reviewBeforePDF(resume);
        const lines = [
          `Pontuação: ${review.score}/100 — ${review.grade}`,
          '',
          review.errors.length > 0 ? `❌ Erros (${review.errors.length}):\n${review.errors.map((e) => `• ${e}`).join('\n')}` : '',
          review.warnings.length > 0 ? `⚠️ Avisos (${review.warnings.length}):\n${review.warnings.map((w) => `• ${w}`).join('\n')}` : '',
          review.tips.length > 0 ? `💡 Dicas:\n${review.tips.map((t) => `• ${t}`).join('\n')}` : '',
          review.errors.length === 0 ? '\n✅ Nenhum erro crítico encontrado. Seu currículo está pronto para exportar!' : '',
        ].filter(Boolean).join('\n\n');
        return { title: 'Revisão Completa do Currículo', content: lines };
      }
      default:
        return null;
    }
  };

  const modal = getModalContent();

  // ── Action buttons ──────────────────────────────────────────────────────────

  const actions = [
    { id: 'improve-summary' as ModalType, icon: <Sparkles size={12} />, label: 'Melhorar Resumo', color: 'sky' },
    { id: 'rewrite-exp' as ModalType, icon: <FileText size={12} />, label: 'Reescrever Experiências', color: 'sky' },
    { id: 'suggest-skills' as ModalType, icon: <Zap size={12} />, label: 'Sugerir Habilidades', color: 'sky' },
    { id: 'cover-letter' as ModalType, icon: <FileText size={12} />, label: 'Gerar Carta de Apresentação', color: 'violet' },
    { id: 'whatsapp' as ModalType, icon: <MessageSquare size={12} />, label: 'Mensagem para Recrutador', color: 'violet' },
    { id: 'pre-pdf' as ModalType, icon: <Send size={12} />, label: 'Revisar antes de exportar', color: 'emerald' },
  ];

  return (
    <>
      <div className="flex flex-col h-full bg-slate-900 text-white overflow-hidden">
        {/* Header */}
        <div className="flex-shrink-0 flex items-center gap-2.5 px-4 py-3.5 border-b border-slate-700/60 bg-slate-800">
          <div className="w-7 h-7 bg-gradient-to-br from-sky-400 to-violet-500 rounded-lg flex items-center justify-center shadow">
            <Sparkles size={13} className="text-white" />
          </div>
          <div>
            <p className="text-xs font-bold text-white leading-none">Assistente IA</p>
            <p className="text-xs text-slate-400 leading-none mt-0.5">Análise em tempo real</p>
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-emerald-400 font-medium">Ativo</span>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto min-h-0 px-3 py-3 space-y-4">
          {/* Score */}
          <div className="bg-slate-800/60 rounded-2xl p-4 flex items-center gap-4 border border-slate-700/40">
            <ScoreRing score={analysis.score} grade={analysis.grade} />
            <div className="flex-1 space-y-2">
              <p className="text-xs font-semibold text-slate-300">Qualidade do currículo</p>
              <BreakdownBars breakdown={analysis.breakdown} maxes={maxes} />
            </div>
          </div>

          {/* ATS */}
          <ATSBadge level={analysis.atsLevel} score={analysis.atsScore} />

          {/* Adaptar para vaga */}
          <div className="bg-slate-800/40 rounded-xl border border-slate-700/40">
            <button
              onClick={() => setShowJobInput((v) => !v)}
              className="w-full flex items-center gap-2 px-3.5 py-3 hover:bg-slate-700/30 transition-colors rounded-xl"
            >
              <Target size={13} className="text-violet-400" />
              <span className="text-xs font-semibold text-slate-300">Adaptar para uma vaga</span>
              {showJobInput ? <ChevronDown size={12} className="ml-auto text-slate-500" /> : <ChevronRight size={12} className="ml-auto text-slate-500" />}
            </button>
            {showJobInput && (
              <div className="px-3.5 pb-3.5 space-y-2">
                <textarea
                  value={jobDesc}
                  onChange={(e) => setJobDesc(e.target.value)}
                  placeholder="Cole aqui a descrição da vaga ou o cargo (ex: Analista de Marketing Sênior)..."
                  rows={4}
                  className="w-full px-3 py-2 text-xs bg-slate-700/50 border border-slate-600/50 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-violet-400 resize-none leading-relaxed"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => setModalType('job-adapt')}
                    disabled={!jobDesc.trim()}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold bg-violet-500 hover:bg-violet-600 disabled:opacity-40 text-white rounded-xl transition-colors"
                  >
                    <Zap size={11} /> Extrair palavras-chave
                  </button>
                  <button
                    onClick={() => setModalType('cover-letter')}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold bg-slate-600 hover:bg-slate-500 text-white rounded-xl transition-colors"
                  >
                    <FileText size={11} /> Carta
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Suggestions */}
          {analysis.suggestions.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide px-0.5 flex items-center gap-1.5">
                <Info size={11} />
                {analysis.suggestions.length} sugestão(ões)
              </p>
              {analysis.suggestions.slice(0, 6).map((s) => (
                <SuggestionCard key={s.id} s={s} onStepClick={onGoToStep} />
              ))}
            </div>
          )}

          {/* Strengths */}
          {analysis.strengths.length > 0 && (
            <div className="space-y-2">
              <button
                onClick={() => setShowStrengths((v) => !v)}
                className="text-xs font-bold text-slate-400 uppercase tracking-wide px-0.5 flex items-center gap-1.5 hover:text-slate-300 transition-colors"
              >
                <CheckCircle2 size={11} className="text-emerald-500" />
                {analysis.strengths.length} ponto(s) forte(s)
                {showStrengths ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
              </button>
              {showStrengths && (
                <div className="space-y-1.5">
                  {analysis.strengths.map((s) => (
                    <div key={s} className="flex items-center gap-2 px-3 py-2 bg-emerald-900/30 border border-emerald-700/30 rounded-xl">
                      <CheckCircle2 size={11} className="text-emerald-400 flex-shrink-0" />
                      <span className="text-xs text-emerald-300">{s}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Action buttons */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide px-0.5">Ações com IA</p>
            <div className="space-y-1.5">
              {actions.map((action) => (
                <button
                  key={action.id}
                  onClick={() => setModalType(action.id)}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-left transition-all bg-slate-800/60 border border-slate-700/40 hover:bg-slate-700/60 hover:border-slate-600/60 group"
                >
                  <span className="text-slate-400 group-hover:text-sky-400 transition-colors">{action.icon}</span>
                  <span className="text-xs font-medium text-slate-300 group-hover:text-white transition-colors flex-1">
                    ✨ {action.label}
                  </span>
                  <ChevronRight size={11} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
                </button>
              ))}
            </div>
          </div>

          <div className="h-2" />
        </div>
      </div>

      {/* Modal */}
      {modalType && modal && (
        <AIModal
          title={modal.title}
          content={modal.content ?? ''}
          tabs={modal.tabs}
          onClose={() => setModalType(null)}
          onApply={modal.apply}
          applyLabel={modal.applyLabel}
        />
      )}
    </>
  );
}
