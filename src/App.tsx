import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  Download, Printer, CheckCircle, Loader2, AlertCircle,
  Link2, X, ChevronLeft, ChevronRight, Eye, ArrowLeft,
  Sparkles, PanelRightOpen, PanelRightClose, LayoutPanelLeft, LayoutTemplate, ChevronDown,
} from 'lucide-react';
import { useResume } from './hooks/useResume';
import { exportPDF } from './lib/pdfExport';
import { supabase } from './lib/supabase';
import { AuthPage } from './components/auth/AuthPage';
import { DashboardPage } from './components/dashboard/DashboardPage';
import { PersonalStep } from './components/wizard/steps/PersonalStep';
import { SummaryStep } from './components/wizard/steps/SummaryStep';
import { ExperienceStep } from './components/wizard/steps/ExperienceStep';
import { EducationStep } from './components/wizard/steps/EducationStep';
import { SkillsStep } from './components/wizard/steps/SkillsStep';
import { ReviewStep } from './components/wizard/steps/ReviewStep';
import { WizardProgress, WIZARD_STEPS } from './components/wizard/WizardProgress';
import { ZoomablePreview } from './components/preview/ZoomablePreview';
import { AIAssistant } from './components/ai/AIAssistant';
import { ModernTemplate } from './components/preview/ModernTemplate';
import { MinimalTemplate } from './components/preview/MinimalTemplate';
import { PersonalInfo, Resume, SectionId, TemplateId } from './types/resume';
import { analyzeResume } from './lib/aiEngine';

// ─── App-level view types ──────────────────────────────────────────────────────

type AppView = 'landing' | 'dashboard' | 'editor' | 'public';
type MobileTab = 'form' | 'preview' | 'ai';

// ─── Utility helpers ───────────────────────────────────────────────────────────

function calcProgress(r: ReturnType<typeof useResume>['resume']): number {
  if (!r) return 0;
  const checks = [
    !!r.personalInfo.name, !!r.personalInfo.jobTitle,
    !!r.personalInfo.email, !!r.personalInfo.phone,
    !!r.personalInfo.city, r.summary.length > 30,
    r.experience.length > 0, r.education.length > 0,
    r.skills.length >= 3, r.languages.length >= 1,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

function calcCompletedSteps(r: ReturnType<typeof useResume>['resume']): Set<number> {
  if (!r) return new Set();
  const s = new Set<number>();
  const pi = r.personalInfo;
  if (pi.name && pi.email && pi.phone) s.add(1);
  if (r.summary.length > 30) s.add(2);
  if (r.experience.length > 0) s.add(3);
  if (r.education.length > 0) s.add(4);
  if (r.skills.length >= 3 || r.languages.length >= 1) s.add(5);
  return s;
}


// ─── Root controller ───────────────────────────────────────────────────────────

export default function App() {
  const [view, setView] = useState<AppView>('landing');
  const [editingResumeId, setEditingResumeId] = useState<string | null>(null);
  const [publicResume, setPublicResume] = useState<Resume | null>(null);
  const [publicLoading, setPublicLoading] = useState(
    () => !!new URLSearchParams(window.location.search).get('r')
  );

  // Check for public share link on mount
  useEffect(() => {
    const shareId = new URLSearchParams(window.location.search).get('r');
    if (!shareId) return;
    setPublicLoading(true);
    supabase
      .from('resumes')
      .select('id, share_id, data')
      .eq('share_id', shareId)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setPublicResume({ id: data.id, shareId: data.share_id, ...data.data } as Resume);
          setView('public');
        }
        setPublicLoading(false);
      });
  }, []);

  const handleEditResume = useCallback((id: string) => {
    setEditingResumeId(id);
    setView('editor');
  }, []);

  const handleBackToDashboard = useCallback(() => {
    setEditingResumeId(null);
    setView('dashboard');
  }, []);

  const handleEnterPlatform = useCallback(() => {
    setView('dashboard');
  }, []);

  if (publicLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-sky-500" size={36} />
      </div>
    );
  }

  // Public share link always takes priority
  if (publicResume) {
    return <PublicResumeView resume={publicResume} />;
  }

  if (view === 'landing') {
    return <AuthPage onEnter={handleEnterPlatform} />;
  }

  if (view === 'dashboard' || !editingResumeId) {
    return <DashboardPage onEdit={handleEditResume} />;
  }

  return <ResumeEditor resumeId={editingResumeId} onBack={handleBackToDashboard} />;
}

// ─── Public read-only view ────────────────────────────────────────────────────

function PublicResumeView({ resume }: { resume: Resume }) {
  const [exporting, setExporting] = useState(false);
  const TemplateComp = resume.template === 'minimal' ? MinimalTemplate : ModernTemplate;
  const A4_W = 794;

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportPDF('resume-preview', resume.personalInfo.name || 'curriculo');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center bg-slate-300"
      style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' } as React.CSSProperties}
    >
      {/* Floating action bar — hidden on print */}
      {(
        <div className="no-print sticky top-0 z-10 w-full flex justify-center py-3 px-4 bg-slate-800/80 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <button
              onClick={handleExport}
              disabled={exporting}
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-sky-500 hover:bg-sky-600 disabled:opacity-60 rounded-xl shadow-md transition-colors"
            >
              {exporting ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
              {exporting ? 'Gerando PDF…' : 'Baixar PDF'}
            </button>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white/90 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl transition-colors"
            >
              <Printer size={15} />
              Imprimir
            </button>
          </div>
        </div>
      )}

      {/* Resume — full width on mobile, A4 on desktop */}
      <div className="w-full flex justify-center py-6 px-2 sm:px-4">
        <div
          id="public-resume-preview"
          style={{
            width: A4_W,
            maxWidth: '100%',
            boxShadow: '0 8px 40px rgba(0,0,0,0.25)',
            borderRadius: 3,
            overflow: 'hidden',
            background: '#fff',
          }}
        >
          <TemplateComp resume={resume} />
        </div>
      </div>
    </div>
  );
}

// ─── Resume Editor (full-screen editor) ───────────────────────────────────────

function ResumeEditor({ resumeId, onBack }: { resumeId: string; onBack: () => void }) {
  const r = useResume(resumeId);
  const [currentStep, setCurrentStep] = useState(1);
  const [animKey, setAnimKey] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [zoom, setZoom] = useState(75);
  const [mobileTab, setMobileTab] = useState<MobileTab>('form');
  const [showAI, setShowAI] = useState(true);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  const goToStep = useCallback((step: number) => {
    setDirection(step > currentStep ? 1 : -1);
    setCurrentStep(step);
    setAnimKey((k) => k + 1);
    formRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentStep]);

  const nextStep = () => currentStep < 6 && goToStep(currentStep + 1);
  const prevStep = () => currentStep > 1 && goToStep(currentStep - 1);

  const handleApplySummary = useCallback((text: string) => { r.updateSummary(text); }, [r]);
  const handleApplySkills = useCallback((skills: string[]) => { skills.forEach((s) => r.addSkill(s)); goToStep(5); }, [r, goToStep]);
  const handleApplyActivities = useCallback(
    (rewrites: { id: string; activities: string[] }[]) => {
      rewrites.forEach(({ id, activities }) => {
        activities.forEach((act, idx) => r.updateExperienceActivity(id, idx, act));
      });
    },
    [r],
  );

  const handleExportPDF = useCallback(async () => {
    if (exporting || !r.resume) return;
    setExporting(true);
    try {
      await exportPDF('resume-preview', r.resume.personalInfo.name || 'curriculo');
    } finally {
      setExporting(false);
    }
  }, [exporting, r.resume]);

  const handleShare = useCallback(async () => {
    if (!r.resume) return;
    setShowShareModal(true);
    const url = `${window.location.origin}?r=${r.resume.shareId}`;
    try { await navigator.clipboard.writeText(url); setShareCopied(true); setTimeout(() => setShareCopied(false), 3000); } catch { /* */ }
  }, [r.resume]);

  const handleCopyLink = useCallback(async () => {
    if (!r.resume) return;
    await navigator.clipboard.writeText(`${window.location.origin}?r=${r.resume.shareId}`).catch(() => {});
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 3000);
  }, [r.resume]);

  if (r.loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3">
          <Loader2 className="animate-spin text-sky-500 mx-auto" size={36} />
          <p className="text-slate-500 text-sm">Carregando currículo...</p>
        </div>
      </div>
    );
  }
  if (!r.resume) return (
    <div className="h-screen flex items-center justify-center bg-slate-50">
      <p className="text-slate-500">Erro ao carregar. <button className="text-sky-500 underline" onClick={onBack}>Voltar</button></p>
    </div>
  );

  const { resume } = r;
  const progress = calcProgress(resume);
  const completedSteps = calcCompletedSteps(resume);
  const analysis = analyzeResume(resume);
  const shareUrl = `${window.location.origin}?r=${resume.shareId}`;

  const renderStep = () => {
    switch (currentStep) {
      case 1: return (
        <PersonalStep
          data={resume.personalInfo}
          onChange={(f, v) => r.updatePersonalInfo(f as keyof PersonalInfo, v)}
        />
      );
      case 2: return <SummaryStep value={resume.summary} onChange={r.updateSummary} />;
      case 3: return (
        <ExperienceStep
          items={resume.experience}
          onAdd={r.addExperience}
          onUpdate={r.updateExperience}
          onUpdateActivity={r.updateExperienceActivity}
          onAddActivity={r.addExperienceActivity}
          onInsertActivity={r.insertExperienceActivity}
          onRemoveActivity={r.removeExperienceActivity}
          onRemove={r.removeExperience}
          onMove={r.moveExperience}
          onDuplicate={r.duplicateExperience}
        />
      );
      case 4: return (
        <EducationStep
          education={resume.education}
          courses={resume.courses}
          certifications={resume.certifications}
          onAddEdu={r.addEducation}
          onUpdateEdu={r.updateEducation}
          onRemoveEdu={r.removeEducation}
          onAddCourse={r.addCourse}
          onUpdateCourse={r.updateCourse}
          onRemoveCourse={r.removeCourse}
          onAddCert={r.addCertification}
          onUpdateCert={r.updateCertification}
          onRemoveCert={r.removeCertification}
        />
      );
      case 5: return (
        <SkillsStep
          skills={resume.skills}
          languages={resume.languages}
          onAddSkill={r.addSkill}
          onRemoveSkill={r.removeSkill}
          onAddLanguage={r.addLanguage}
          onUpdateLanguage={r.updateLanguage}
          onRemoveLanguage={r.removeLanguage}
        />
      );
      case 6: return (
        <ReviewStep
          resume={resume}
          onUpdateAdditional={r.updateAdditionalInfo}
          onUpdateSocial={r.updateSocialLinks}
          onToggleSection={(id) => r.toggleSection(id as SectionId)}
          onMoveSection={(id, dir) => r.moveSection(id as SectionId, dir)}
          onSetTemplate={(t: TemplateId) => r.setTemplate(t)}
          onGoToStep={goToStep}
          onExportPDF={handleExportPDF}
          onPrint={() => window.print()}
          onShare={handleShare}
          exporting={exporting}
        />
      );
      default: return null;
    }
  };

  return (
    <>
      <style>{`@media print { body > * { visibility:hidden; } #resume-preview, #resume-preview * { visibility:visible; } #resume-preview { position:fixed; top:0; left:0; width:100%; } }`}</style>

      <div className="h-screen w-screen flex flex-col overflow-hidden">
        {/* ── Navbar ── */}
        <header className="no-print flex-shrink-0 h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-5 z-30 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 hover:bg-slate-100 px-2 py-1.5 rounded-lg transition-colors"
            >
              <ArrowLeft size={15} />
              <span className="hidden sm:inline">Meus Currículos</span>
            </button>
            <div className="w-px h-5 bg-slate-200" />
            <span className="font-semibold text-slate-600 text-xs hidden md:inline truncate max-w-[160px]">
              {resume.personalInfo.name || 'Novo Currículo'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Quality indicator */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl">
              <span className="text-xs text-slate-500 font-medium">Qualidade</span>
              <div className="flex items-center gap-1">
                <div className="h-1.5 w-16 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sky-500 rounded-full transition-all duration-700"
                    style={{ width: `${analysis.score}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-sky-600">{analysis.score}</span>
              </div>
            </div>

            {/* Save indicator */}
            <div className="hidden sm:flex items-center gap-1.5 text-xs px-2">
              {r.saveStatus === 'saving' && <><Loader2 size={11} className="animate-spin text-slate-400" /><span className="text-slate-400">Salvando...</span></>}
              {r.saveStatus === 'saved' && <><CheckCircle size={11} className="text-emerald-500" /><span className="text-emerald-600 font-medium">Salvo</span></>}
              {r.saveStatus === 'error' && <><AlertCircle size={11} className="text-red-400" /><span className="text-red-500">Erro</span></>}
            </div>

            {/* Mobile tabs */}
            <div className="md:hidden flex bg-slate-100 rounded-xl p-0.5 gap-0.5">
              {([
                { id: 'form', icon: <LayoutPanelLeft size={13} />, label: 'Form' },
                { id: 'preview', icon: <Eye size={13} />, label: 'Prévia' },
                { id: 'ai', icon: <Sparkles size={13} />, label: 'IA' },
              ] as { id: MobileTab; icon: React.ReactNode; label: string }[]).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setMobileTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${mobileTab === tab.id ? 'bg-white text-sky-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* AI toggle */}
            <button
              onClick={() => setShowAI((v) => !v)}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              title={showAI ? 'Ocultar Assistente IA' : 'Mostrar Assistente IA'}
            >
              <Sparkles size={13} className="text-sky-500" />
              <span className="hidden lg:inline">Assistente IA</span>
              {showAI ? <PanelRightClose size={13} /> : <PanelRightOpen size={13} />}
            </button>

            <button onClick={() => window.print()}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">
              <Printer size={13} />
            </button>

            {/* Template switcher */}
            <TemplateSwitcher
              current={resume.template}
              onChange={(t) => r.setTemplate(t)}
            />

            {/* Brand logo */}
            <div className="hidden xl:flex pl-2 border-l border-slate-200 ml-1">
              <img
                src="/images/Captura_de_tela_3-7-2026_01555_.jpeg"
                alt="Ser Adolescente Educação"
                className="h-8 object-contain"
              />
            </div>
          </div>
        </header>

        {/* ── Main content ── */}
        <div className="flex-1 flex min-h-0 overflow-hidden">

          {/* LEFT: Form panel */}
          <div className={`flex flex-col min-h-0 border-r border-slate-200 bg-white w-full md:w-[40%] lg:w-[38%] ${mobileTab !== 'form' ? 'hidden md:flex' : 'flex'}`}>
            <WizardProgress
              currentStep={currentStep}
              progress={progress}
              completedSteps={completedSteps}
              onStepClick={goToStep}
            />
            <div ref={formRef} className="flex-1 overflow-y-auto min-h-0 px-4 sm:px-5 py-4 sm:py-5">
              <div key={animKey} className={`step-enter ${direction > 0 ? 'from-right' : 'from-left'}`}>
                {renderStep()}
              </div>
            </div>
            <div className="flex-shrink-0 bg-white border-t border-slate-100 px-4 py-3 flex items-center justify-between gap-2">
              <button onClick={prevStep} disabled={currentStep === 1}
                className="flex items-center gap-1.5 px-3 sm:px-4 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 disabled:opacity-30 rounded-xl transition-all min-w-[80px] justify-center">
                <ChevronLeft size={15} />
                <span className="hidden sm:inline">{currentStep > 1 ? WIZARD_STEPS[currentStep - 2].label : 'Anterior'}</span>
                <span className="sm:hidden">Voltar</span>
              </button>
              <div className="flex items-center gap-1">
                {WIZARD_STEPS.map((s) => (
                  <button key={s.id} onClick={() => goToStep(s.id)}
                    className={`h-2 rounded-full transition-all duration-300 ${s.id === currentStep ? 'bg-sky-500 w-5' : completedSteps.has(s.id) ? 'bg-sky-300 w-2' : 'bg-slate-200 w-2'}`}
                  />
                ))}
              </div>
              <button onClick={nextStep} disabled={currentStep === 6}
                className="flex items-center gap-1.5 px-3 sm:px-4 py-2.5 text-sm font-semibold text-white bg-sky-500 hover:bg-sky-600 disabled:opacity-30 rounded-xl transition-all shadow-sm shadow-sky-200 min-w-[80px] justify-center">
                <span className="hidden sm:inline">{currentStep < 6 ? WIZARD_STEPS[currentStep].label : 'Concluído'}</span>
                <span className="sm:hidden">{currentStep < 6 ? 'Próximo' : 'Fim'}</span>
                {currentStep < 6 && <ChevronRight size={15} />}
              </button>
            </div>
          </div>

          {/* Mobile FAB — quick preview toggle */}
          {mobileTab === 'form' && (
            <button
              onClick={() => setMobileTab('preview')}
              className="md:hidden fixed bottom-20 right-4 z-40 flex items-center gap-2 px-4 py-3 bg-sky-500 text-white text-xs font-bold rounded-full shadow-lg shadow-sky-300/50 hover:bg-sky-600 active:scale-95 transition-all"
            >
              <Eye size={14} />
              Ver prévia
            </button>
          )}
          {mobileTab === 'preview' && (
            <button
              onClick={() => setMobileTab('form')}
              className="md:hidden fixed bottom-20 right-4 z-40 flex items-center gap-2 px-4 py-3 bg-slate-700 text-white text-xs font-bold rounded-full shadow-lg shadow-slate-400/50 hover:bg-slate-800 active:scale-95 transition-all"
            >
              <ChevronLeft size={14} />
              Voltar ao form
            </button>
          )}

          {/* RIGHT: Preview + AI */}
          <div className={`flex-1 min-h-0 flex overflow-hidden ${mobileTab === 'form' ? 'hidden md:flex' : mobileTab === 'preview' ? 'flex' : mobileTab === 'ai' ? 'hidden md:flex' : 'flex'}`}>
            {/* Preview */}
            <div className={`min-h-0 flex-col flex-1 ${mobileTab === 'ai' ? 'hidden md:flex' : 'flex'}`}>
              <ZoomablePreview
                resume={resume}
                zoom={zoom}
                onZoomChange={setZoom}
                onExportPDF={handleExportPDF}
                onShare={handleShare}
                exporting={exporting}
              />
            </div>

            {/* AI panel */}
            <div className={`min-h-0 flex-col border-l border-slate-700/50
              ${showAI ? 'hidden md:flex md:w-72 lg:w-80' : 'hidden'}
              ${mobileTab === 'ai' ? '!flex flex-col w-full md:w-72 lg:w-80' : ''}
            `}>
              <AIAssistant
                resume={resume}
                onGoToStep={(step) => { goToStep(step); if (window.innerWidth < 768) setMobileTab('form'); }}
                onApplySummary={(text) => { handleApplySummary(text); goToStep(2); if (window.innerWidth < 768) setMobileTab('form'); }}
                onApplySkills={handleApplySkills}
                onApplyActivities={handleApplyActivities}
              />
            </div>
          </div>

          {/* Mobile preview tab */}
          <div className={`flex-1 min-h-0 flex-col ${mobileTab === 'preview' ? 'flex md:hidden' : 'hidden'}`}>
            <ZoomablePreview
              resume={resume}
              zoom={zoom}
              onZoomChange={setZoom}
              onExportPDF={handleExportPDF}
              onShare={handleShare}
              exporting={exporting}
            />
          </div>
        </div>
      </div>

      {/* Share modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowShareModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-slate-800">Compartilhar currículo</h2>
              <button onClick={() => setShowShareModal(false)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"><X size={16} /></button>
            </div>
            <p className="text-sm text-slate-500 mb-4">Qualquer pessoa com este link pode visualizar e baixar seu currículo em PDF.</p>
            <div className="flex items-center gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl mb-4">
              <Link2 size={13} className="text-slate-400 flex-shrink-0" />
              <span className="text-xs text-slate-600 truncate flex-1">{shareUrl}</span>
            </div>
            <div className="flex gap-2 mb-3">
              <button onClick={handleCopyLink}
                className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${shareCopied ? 'bg-emerald-500 text-white' : 'bg-sky-500 hover:bg-sky-600 text-white'}`}>
                <Link2 size={13} />
                {shareCopied ? 'Copiado!' : 'Copiar link'}
              </button>
              <button
                onClick={() => {
                  const whatsappNum = resume.personalInfo.whatsapp || resume.personalInfo.phone;
                  const text = `Olá! Aqui está meu currículo digital: ${shareUrl}`;
                  const url = whatsappNum
                    ? `https://wa.me/${whatsappNum.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`
                    : `https://wa.me/?text=${encodeURIComponent(text)}`;
                  window.open(url, '_blank', 'noopener');
                }}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold bg-emerald-500 hover:bg-emerald-600 text-white transition-all flex items-center justify-center gap-2"
              >
                <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                WhatsApp
              </button>
            </div>
            <div className="mt-2 flex flex-col items-center gap-2">
              <p className="text-xs text-slate-400">QR Code</p>
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(shareUrl)}`}
                alt="QR Code" className="w-28 h-28 rounded-xl border border-slate-200" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ─── Template Switcher dropdown ────────────────────────────────────────────────

const TEMPLATES: { id: TemplateId; label: string }[] = [
  { id: 'modern', label: 'Moderno' },
  { id: 'minimal', label: 'Minimalista' },
];

function TemplateSwitcher({ current, onChange }: { current: TemplateId; onChange: (t: TemplateId) => void }) {
  const [open, setOpen] = useState(false);
  const currentLabel = TEMPLATES.find((t) => t.id === current)?.label ?? 'Moderno';

  return (
    <div className="relative hidden sm:block">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors border border-slate-200"
        title="Mudar layout do currículo"
      >
        <LayoutTemplate size={13} className="text-sky-500" />
        <span className="hidden lg:inline">{currentLabel}</span>
        <ChevronDown size={11} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 z-50 bg-white border border-slate-200 rounded-xl shadow-lg py-1 w-40 overflow-hidden">
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                onClick={() => { onChange(t.id); setOpen(false); }}
                className={`w-full text-left px-4 py-2.5 text-xs font-medium transition-colors flex items-center justify-between ${
                  t.id === current
                    ? 'bg-sky-50 text-sky-600 font-bold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t.label}
                {t.id === current && <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
