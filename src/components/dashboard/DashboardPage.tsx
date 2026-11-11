import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, FileText, Edit3, Loader2,
  Home, Clock, Sparkles,
  TrendingUp, Target, Zap, Download, Copy, Trash2, AlertTriangle,
  MessageCircle, Check, Link2,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { DEFAULT_RESUME, Resume } from '../../types/resume';
import { ModernTemplate } from '../preview/ModernTemplate';
import { MinimalTemplate } from '../preview/MinimalTemplate';
import { exportPDF } from '../../lib/pdfExport';

interface ResumeRow {
  id: string;
  share_id: string;
  title: string;
  data: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

interface Props {
  onEdit: (id: string) => void;
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'agora';
  if (mins < 60) return `${mins}min atrás`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h atrás`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d atrás`;
  return new Date(dateStr).toLocaleDateString('pt-BR');
}

function getDisplayName(row: ResumeRow): string {
  if (row.title) return row.title;
  const pi = (row.data as { personalInfo?: { name?: string } })?.personalInfo;
  if (pi?.name) return pi.name;
  return 'Currículo sem título';
}

function getJobTitle(row: ResumeRow): string {
  const pi = (row.data as { personalInfo?: { jobTitle?: string } })?.personalInfo;
  return pi?.jobTitle || 'Cargo não informado';
}

function getCompletionPct(row: ResumeRow): number {
  const d = row.data as {
    personalInfo?: { name?: string; email?: string; phone?: string; jobTitle?: string };
    summary?: string;
    experience?: unknown[];
    education?: unknown[];
    skills?: unknown[];
    languages?: unknown[];
  };
  const checks = [
    !!d.personalInfo?.name,
    !!d.personalInfo?.email,
    !!d.personalInfo?.phone,
    !!d.personalInfo?.jobTitle,
    (d.summary?.length ?? 0) > 30,
    (d.experience?.length ?? 0) > 0,
    (d.education?.length ?? 0) > 0,
    (d.skills?.length ?? 0) >= 3,
    (d.languages?.length ?? 0) >= 1,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

function buildResume(row: ResumeRow): Resume {
  const raw = row.data as Partial<Resume>;
  return {
    ...DEFAULT_RESUME,
    ...raw,
    id: row.id,
    shareId: row.share_id,
    personalInfo: {
      ...DEFAULT_RESUME.personalInfo,
      ...(raw.personalInfo ?? {}),
    },
    sections: raw.sections ?? DEFAULT_RESUME.sections,
  };
}

function shareUrl(shareId: string): string {
  return `${window.location.origin}?r=${shareId}`;
}

function whatsAppShareMsg(name: string, link: string): string {
  return `Olá! ${name} seu currículo foi criado com sucesso em nossa plataforma, uma iniciativa que conecta jovens às melhores oportunidades do mercado de trabalho. Acesse ele clicando aqui: ${link}`;
}

const TEMPLATE_LABELS: Record<string, string> = {
  modern: 'Moderno',
  minimal: 'Minimalista',
};

const A4_W = 794;

function ResumeCardPreview({ row, onEdit, onDuplicate, onDelete }: {
  row: ResumeRow;
  onEdit: (id: string) => void;
  onDuplicate: (row: ResumeRow) => void;
  onDelete: (id: string) => void;
}) {
  const resume = buildResume(row);
  const TemplateComp = resume.template === 'minimal' ? MinimalTemplate : ModernTemplate;
  const pct = getCompletionPct(row);
  const name = getDisplayName(row);
  const job = getJobTitle(row);
  const template = resume.template;
  const previewId = `card-preview-${row.id}`;

  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [duplicating, setDuplicating] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const link = shareUrl(row.share_id);

  const handleCopyLink = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await navigator.clipboard.writeText(link).catch(() => {});
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const handleWhatsApp = (e: React.MouseEvent) => {
    e.stopPropagation();
    const candidateName = (row.data as { personalInfo?: { name?: string } })?.personalInfo?.name || name;
    window.open(`https://wa.me/?text=${encodeURIComponent(whatsAppShareMsg(candidateName, link))}`, '_blank');
  };

  const handleDownloadPdf = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      await exportPDF(previewId, resume.personalInfo.name || 'curriculo');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleDuplicate = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (duplicating) return;
    setDuplicating(true);
    onDuplicate(row);
    setDuplicating(false);
  };

  const DISPLAY_W = 320;
  const scale = DISPLAY_W / A4_W;
  const PREVIEW_H = 168;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 group">

      {/* ── Resume preview thumbnail ── */}
      <div
        className="relative overflow-hidden cursor-pointer"
        style={{ height: PREVIEW_H }}
        onClick={() => onEdit(row.id)}
      >
        {/* Scaled-down template — assigned a unique ID for PDF export */}
        <div
          id={previewId}
          style={{
            width: A4_W,
            transformOrigin: 'top left',
            transform: `scale(${scale})`,
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        >
          <TemplateComp resume={resume} />
        </div>

        {/* White wash overlay */}
        <div className="absolute inset-0" style={{ background: 'rgba(255,255,255,0.38)' }} />

        {/* Bottom fade */}
        <div
          className="absolute bottom-0 left-0 right-0"
          style={{
            height: 56,
            background: 'linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0.98) 100%)',
          }}
        />

        {/* Template badge */}
        <div className="absolute top-2.5 right-2.5">
          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-white/95 text-slate-600 shadow-sm border border-slate-200">
            {TEMPLATE_LABELS[template] ?? 'Moderno'}
          </span>
        </div>

        {/* Hover pill */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <div className="flex items-center gap-1.5 text-xs font-bold px-4 py-2 bg-sky-500 text-white rounded-full shadow-lg">
            <Edit3 size={12} /> Editar
          </div>
        </div>
      </div>

      {/* ── Card body ── */}
      <div className="px-5 pt-3.5 pb-5">
        <h3 className="font-black text-slate-800 text-sm truncate">{name}</h3>
        <p className="text-slate-500 text-xs truncate mt-0.5">{job}</p>

        {/* Completion bar */}
        <div className="mt-3.5">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] text-slate-500 font-semibold">Preenchimento</span>
            <span
              className="text-[10px] font-bold"
              style={{ color: pct >= 80 ? '#16a34a' : pct >= 50 ? '#d97706' : '#64748b' }}
            >
              {pct}%
            </span>
          </div>
          <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${pct}%`,
                backgroundColor: pct >= 80 ? '#16a34a' : pct >= 50 ? '#d97706' : '#38bdf8',
              }}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between mt-4 pt-3.5 border-t border-slate-100">
          <div className="flex items-center gap-1.5 text-slate-500 text-[10px] font-medium">
            <Clock size={10} />
            <span>{timeAgo(row.updated_at)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleDuplicate}
              disabled={duplicating}
              className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold rounded-lg transition-colors bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-50"
              title="Duplicar currículo"
            >
              {duplicating ? <Loader2 size={11} className="animate-spin" /> : <Copy size={11} />}
              Duplicar
            </button>
            <button
              onClick={handleDownloadPdf}
              disabled={downloadingPdf}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-bold rounded-lg transition-colors bg-slate-100 text-slate-700 hover:bg-sky-50 hover:text-sky-600 disabled:opacity-50"
            >
              {downloadingPdf
                ? <Loader2 size={11} className="animate-spin" />
                : <Download size={11} />}
              Baixar PDF
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(row.id); }}
              className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold rounded-lg transition-colors bg-red-50 text-red-500 hover:bg-red-100"
              title="Excluir currículo"
            >
              <Trash2 size={11} />
            </button>
          </div>
        </div>

        {/* ── Share section ── */}
        <div className="mt-3 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-2 mb-2">
            <Link2 size={10} className="text-slate-400 flex-shrink-0" />
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide flex-1">Link público</span>
            <button
              onClick={handleWhatsApp}
              className="flex items-center gap-1 px-2 py-1 text-[10px] font-bold rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors"
            >
              <MessageCircle size={10} /> WhatsApp
            </button>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-200">
            <span className="flex-1 text-[9px] text-slate-500 truncate font-mono">{link}</span>
            <button
              onClick={handleCopyLink}
              title="Copiar link"
              className="flex-shrink-0 p-0.5 text-slate-400 hover:text-sky-500 transition-colors"
            >
              {linkCopied
                ? <Check size={11} className="text-green-500" />
                : <Copy size={11} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DashboardPage({ onEdit }: Props) {
  const [resumes, setResumes] = useState<ResumeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchResumes = useCallback(async () => {
    const { data, error } = await supabase
      .from('resumes')
      .select('id, share_id, title, data, created_at, updated_at')
      .order('updated_at', { ascending: false });
    if (!error && data) setResumes(data as ResumeRow[]);
    setLoading(false);
  }, []);

  useEffect(() => { fetchResumes(); }, [fetchResumes]);

  const handleCreate = async () => {
    setCreating(true);
    const { data, error } = await supabase
      .from('resumes')
      .insert({ data: DEFAULT_RESUME, title: '' })
      .select('id')
      .single();
    setCreating(false);
    if (!error && data) onEdit(data.id);
  };

  const handleDuplicate = useCallback(async (row: ResumeRow) => {
    const copyTitle = row.title ? `Cópia de ${row.title}` : '';
    const { data, error } = await supabase
      .from('resumes')
      .insert({ data: row.data, title: copyTitle })
      .select('id, share_id, title, data, created_at, updated_at')
      .single();
    if (!error && data) {
      setResumes((prev) => [data as ResumeRow, ...prev]);
    }
  }, []);

  const handleDelete = useCallback(async () => {
    if (!deleteConfirmId) return;
    setDeleting(true);
    const { error } = await supabase.from('resumes').delete().eq('id', deleteConfirmId);
    if (!error) setResumes((prev) => prev.filter((r) => r.id !== deleteConfirmId));
    setDeleteConfirmId(null);
    setDeleting(false);
  }, [deleteConfirmId]);

  const firstName = 'visitante';

  return (
    <div className="min-h-screen bg-slate-100">

      {/* ── Header ── */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <img
            src="/images/Captura_de_tela_3-7-2026_01555_.jpeg"
            alt="Ser Adolescente Educação"
            className="h-10 object-contain"
          />
          <div className="flex items-center gap-3">
            <a
              href="/?"
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <Home size={13} />
              <span className="hidden sm:inline">Início</span>
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10 space-y-10">

        {/* ── Welcome hero ── */}
        <div className="bg-sky-500 rounded-3xl px-8 py-8 md:px-12 md:py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
          <svg className="absolute inset-0 w-full h-full opacity-[0.08]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="2" fill="white"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#dots)" />
          </svg>
          <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-white/10 pointer-events-none" />

          <div className="relative z-10 space-y-2">
            <p className="text-sky-100 text-sm font-medium">
              Olá, <span className="font-bold text-white">{firstName}</span>!
            </p>
            <h1 className="text-2xl md:text-3xl font-black text-white leading-tight">
              {resumes.length === 0
                ? 'Pronto para criar seu primeiro currículo?'
                : `Você tem ${resumes.length} currículo${resumes.length > 1 ? 's' : ''}`}
            </h1>
            <p className="text-sky-100 text-sm max-w-md">
              Nosso assistente de IA vai te ajudar a criar um currículo profissional em minutos e aumentar suas chances de ser chamado para entrevistas.
            </p>
          </div>

          <button
            onClick={handleCreate}
            disabled={creating}
            className="relative z-10 flex-shrink-0 flex items-center gap-2 px-6 py-3.5 bg-white text-sky-600 font-black rounded-2xl hover:bg-sky-50 disabled:opacity-60 transition-all shadow-lg text-sm"
          >
            {creating ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
            Novo currículo
          </button>
        </div>

        {/* ── Tips bar ── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: Zap, label: 'Assistente IA', desc: 'Melhora seu texto automaticamente', color: 'text-sky-500 bg-sky-50' },
            { icon: Target, label: 'Compatibilidade ATS', desc: 'Aprovado por sistemas de RH', color: 'text-emerald-500 bg-emerald-50' },
            { icon: TrendingUp, label: 'Templates profissionais', desc: '2 modelos modernos disponíveis', color: 'text-blue-500 bg-blue-50' },
          ].map(({ icon: Icon, label, desc, color }) => (
            <div key={label} className="bg-white border border-slate-200 rounded-2xl px-5 py-4 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
                <Icon size={18} />
              </div>
              <div>
                <p className="text-slate-800 text-sm font-bold">{label}</p>
                <p className="text-slate-500 text-xs mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Resume list ── */}
        <div>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-black text-slate-900">Meus Currículos</h2>
            {resumes.length > 0 && (
              <button
                onClick={handleCreate}
                disabled={creating}
                className="flex items-center gap-1.5 text-sm font-bold text-sky-500 hover:text-sky-600 transition-colors"
              >
                <Plus size={14} /> Novo
              </button>
            )}
          </div>

          {loading && (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="animate-spin text-sky-400" size={28} />
            </div>
          )}

          {!loading && resumes.length === 0 && (
            <div className="bg-white border border-slate-200 rounded-3xl flex flex-col items-center justify-center py-20 px-8 text-center">
              <div className="w-16 h-16 bg-sky-50 rounded-2xl flex items-center justify-center mb-5">
                <FileText size={28} className="text-sky-400" />
              </div>
              <h3 className="text-lg font-black text-slate-800 mb-2">Nenhum currículo ainda</h3>
              <p className="text-slate-600 text-sm mb-6 max-w-xs leading-relaxed">
                Crie agora seu primeiro currículo com a ajuda do nosso assistente de IA e destaque-se no mercado.
              </p>
              <button
                onClick={handleCreate}
                disabled={creating}
                className="flex items-center gap-2 px-6 py-3 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl transition-all shadow-md shadow-sky-100 text-sm"
              >
                {creating ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                Criar meu primeiro currículo
              </button>
            </div>
          )}

          {!loading && resumes.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

              {/* Create new card */}
              <button
                onClick={handleCreate}
                disabled={creating}
                className="group h-[290px] bg-white border-2 border-dashed border-slate-300 hover:border-sky-400 rounded-2xl flex flex-col items-center justify-center gap-3 text-slate-500 hover:text-sky-500 transition-all hover:bg-sky-50/30"
              >
                {creating
                  ? <Loader2 size={22} className="animate-spin" />
                  : <Plus size={22} className="group-hover:scale-110 transition-transform" />}
                <span className="text-sm font-bold">Novo currículo</span>
              </button>

              {/* Resume cards */}
              {resumes.map((row) => (
                <ResumeCardPreview
                  key={row.id}
                  row={row}
                  onEdit={onEdit}
                  onDuplicate={handleDuplicate}
                  onDelete={setDeleteConfirmId}
                />
              ))}
            </div>
          )}
        </div>

        {/* ── Footer ── */}
        <footer className="flex items-center justify-center pt-4 pb-2">
          <p className="text-slate-400 text-xs">
            &copy; {new Date().getFullYear()} Seradolescente Educação. Todos os direitos reservados.
          </p>
        </footer>
      </main>

      {/* ── Delete confirmation modal ── */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
                <AlertTriangle size={18} className="text-red-500" />
              </div>
              <div>
                <h3 className="font-black text-slate-800">Excluir currículo</h3>
                <p className="text-slate-500 text-xs mt-0.5">Ação irreversível</p>
              </div>
            </div>
            <p className="text-slate-600 text-sm mb-5">
              Tem certeza que deseja excluir este currículo? Todos os dados serão perdidos permanentemente.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                disabled={deleting}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white bg-red-500 hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                {deleting ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
