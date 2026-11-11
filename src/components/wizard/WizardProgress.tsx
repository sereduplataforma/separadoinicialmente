import React from 'react';
import { Check, User, FileText, Briefcase, GraduationCap, Zap, Eye } from 'lucide-react';

export const WIZARD_STEPS = [
  { id: 1, label: 'Dados Pessoais', short: 'Pessoal', icon: User },
  { id: 2, label: 'Resumo', short: 'Resumo', icon: FileText },
  { id: 3, label: 'Experiência', short: 'Exp.', icon: Briefcase },
  { id: 4, label: 'Formação', short: 'Form.', icon: GraduationCap },
  { id: 5, label: 'Habilidades', short: 'Habilid.', icon: Zap },
  { id: 6, label: 'Revisão', short: 'Revisão', icon: Eye },
] as const;

interface Props {
  currentStep: number;
  progress: number;
  completedSteps: Set<number>;
  onStepClick: (step: number) => void;
}

export function WizardProgress({ currentStep, progress, completedSteps, onStepClick }: Props) {
  return (
    <div className="flex-shrink-0 bg-white border-b border-slate-100 px-4 pt-4 pb-3 space-y-3">
      {/* Progress bar */}
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="font-semibold text-slate-600">Currículo {progress}% concluído</span>
        <span className="text-slate-400">{completedSteps.size} de {WIZARD_STEPS.length} etapas</span>
      </div>
      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-sky-500 rounded-full transition-all duration-700 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Step indicators */}
      <div className="flex items-center justify-between">
        {WIZARD_STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isActive = currentStep === step.id;
          const isDone = completedSteps.has(step.id) && !isActive;
          const isPast = step.id < currentStep;

          return (
            <React.Fragment key={step.id}>
              <button
                onClick={() => onStepClick(step.id)}
                className="flex flex-col items-center gap-1 group"
                title={step.label}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isActive
                      ? 'bg-sky-500 text-white shadow-md shadow-sky-200 scale-110'
                      : isDone || isPast
                      ? 'bg-sky-100 text-sky-600'
                      : 'bg-slate-100 text-slate-400 group-hover:bg-slate-200'
                  }`}
                >
                  {isDone || isPast ? (
                    <Check size={14} strokeWidth={2.5} />
                  ) : (
                    <Icon size={13} />
                  )}
                </div>
                <span
                  className={`text-xs leading-tight text-center font-medium transition-colors ${
                    isActive ? 'text-sky-600' : isPast ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  {step.short}
                </span>
              </button>
              {idx < WIZARD_STEPS.length - 1 && (
                <div
                  className={`flex-1 h-px mx-1 transition-all duration-500 ${
                    step.id < currentStep ? 'bg-sky-300' : 'bg-slate-200'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
