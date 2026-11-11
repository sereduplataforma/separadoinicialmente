import React, { useState } from 'react';
import { Plus, Trash2, GraduationCap, BookOpen, Award, ChevronDown, ChevronUp } from 'lucide-react';
import { FormInput } from '../../ui/FormInput';
import { Education, EDUCATION_STATUS, Course, Certification } from '../../../types/resume';
import { getYearOptions } from '../../../lib/constants';

const YEAR_OPTS = getYearOptions(1950, new Date().getFullYear() + 5);

interface Props {
  education: Education[];
  courses: Course[];
  certifications: Certification[];
  onAddEdu: () => void;
  onUpdateEdu: (id: string, field: keyof Education, value: string) => void;
  onRemoveEdu: (id: string) => void;
  onAddCourse: () => void;
  onUpdateCourse: (id: string, field: keyof Course, value: string) => void;
  onRemoveCourse: (id: string) => void;
  onAddCert: () => void;
  onUpdateCert: (id: string, field: keyof Certification, value: string) => void;
  onRemoveCert: (id: string) => void;
}

export function EducationStep({
  education, courses, certifications,
  onAddEdu, onUpdateEdu, onRemoveEdu,
  onAddCourse, onUpdateCourse, onRemoveCourse,
  onAddCert, onUpdateCert, onRemoveCert,
}: Props) {
  const [showCourses, setShowCourses] = useState(false);
  const [showCerts, setShowCerts] = useState(false);

  const statusOpts = Object.entries(EDUCATION_STATUS).map(([v, l]) => ({ value: v, label: l }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-800">Formação Acadêmica</h2>
        <p className="text-sm text-slate-500 mt-0.5">Graduação, pós-graduação, cursos e certificações.</p>
      </div>

      {/* Education entries */}
      <div className="space-y-4">
        {education.length === 0 && (
          <div className="bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 p-8 text-center">
            <GraduationCap size={28} className="text-slate-300 mx-auto mb-2" />
            <p className="text-sm text-slate-400">Nenhuma formação adicionada</p>
          </div>
        )}

        {education.map((edu, idx) => (
          <div key={edu.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-violet-500 flex items-center justify-center text-white text-xs font-bold">
                  {idx + 1}
                </div>
                <span className="text-sm font-semibold text-slate-700">
                  {edu.course || edu.institution || `Formação ${idx + 1}`}
                </span>
              </div>
              <button onClick={() => onRemoveEdu(edu.id)}
                className="p-1.5 rounded-lg hover:bg-red-100 text-slate-400 hover:text-red-500 transition-colors">
                <Trash2 size={13} />
              </button>
            </div>

            <FormInput label="Instituição *" placeholder="Ex: Universidade de São Paulo"
              value={edu.institution} onChange={(e) => onUpdateEdu(edu.id, 'institution', e.target.value)} />
            <FormInput label="Curso *" placeholder="Ex: Administração de Empresas"
              value={edu.course} onChange={(e) => onUpdateEdu(edu.id, 'course', e.target.value)} />
            <FormInput label="Cidade" placeholder="São Paulo"
              value={edu.city} onChange={(e) => onUpdateEdu(edu.id, 'city', e.target.value)} />

            <div className="grid grid-cols-3 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Ano início</label>
                <select value={edu.startYear} onChange={(e) => onUpdateEdu(edu.id, 'startYear', e.target.value)}
                  className="w-full px-3 py-2 text-sm font-[inherit] bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition-all">
                  <option value="">Ano</option>
                  {YEAR_OPTS.map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Ano término</label>
                <select value={edu.endYear} onChange={(e) => onUpdateEdu(edu.id, 'endYear', e.target.value)}
                  className="w-full px-3 py-2 text-sm font-[inherit] bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition-all">
                  <option value="">Ano</option>
                  {YEAR_OPTS.map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Situação</label>
                <select value={edu.status} onChange={(e) => onUpdateEdu(edu.id, 'status', e.target.value)}
                  className="w-full px-3 py-2 text-sm font-[inherit] bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition-all">
                  {statusOpts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            </div>
          </div>
        ))}

        <button onClick={onAddEdu}
          className="w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold text-sky-600 border-2 border-dashed border-sky-300 rounded-2xl hover:bg-sky-50 transition-all">
          <Plus size={15} /> Adicionar formação
        </button>
      </div>

      {/* Courses accordion */}
      <div className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden">
        <button
          onClick={() => setShowCourses((v) => !v)}
          className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-amber-500 flex items-center justify-center text-white">
              <BookOpen size={13} />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-slate-700">Cursos Complementares</p>
              {courses.length > 0 && <p className="text-xs text-slate-400">{courses.length} curso(s)</p>}
            </div>
          </div>
          {showCourses ? <ChevronUp size={15} className="text-slate-400" /> : <ChevronDown size={15} className="text-slate-400" />}
        </button>

        {showCourses && (
          <div className="px-5 pb-5 space-y-3 border-t border-slate-200">
            {courses.map((c, idx) => (
              <div key={c.id} className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Curso {idx + 1}</span>
                  <button onClick={() => onRemoveCourse(c.id)} className="p-1 rounded hover:bg-red-100 text-slate-400 hover:text-red-500 transition-colors">
                    <Trash2 size={13} />
                  </button>
                </div>
                <FormInput label="Nome do curso" placeholder="Ex: Excel Avançado" value={c.name}
                  onChange={(e) => onUpdateCourse(c.id, 'name', e.target.value)} />
                <div className="grid grid-cols-2 gap-3">
                  <FormInput label="Instituição" placeholder="Ex: Senac" value={c.institution}
                    onChange={(e) => onUpdateCourse(c.id, 'institution', e.target.value)} />
                  <FormInput label="Carga horária" placeholder="40h" value={c.hours}
                    onChange={(e) => onUpdateCourse(c.id, 'hours', e.target.value)} />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Ano</label>
                  <select value={c.year} onChange={(e) => onUpdateCourse(c.id, 'year', e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent">
                    <option value="">Selecione</option>
                    {YEAR_OPTS.map((y) => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
              </div>
            ))}
            <button onClick={onAddCourse}
              className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-amber-600 border-2 border-dashed border-amber-300 rounded-xl hover:bg-amber-50 transition-all">
              <Plus size={14} /> Adicionar curso
            </button>
          </div>
        )}
      </div>

      {/* Certifications accordion */}
      <div className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden">
        <button
          onClick={() => setShowCerts((v) => !v)}
          className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-rose-500 flex items-center justify-center text-white">
              <Award size={13} />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-slate-700">Certificações</p>
              {certifications.length > 0 && <p className="text-xs text-slate-400">{certifications.length} certificação(ões)</p>}
            </div>
          </div>
          {showCerts ? <ChevronUp size={15} className="text-slate-400" /> : <ChevronDown size={15} className="text-slate-400" />}
        </button>

        {showCerts && (
          <div className="px-5 pb-5 space-y-3 border-t border-slate-200">
            {certifications.map((c, idx) => (
              <div key={c.id} className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">Certificação {idx + 1}</span>
                  <button onClick={() => onRemoveCert(c.id)} className="p-1 rounded hover:bg-red-100 text-slate-400 hover:text-red-500 transition-colors">
                    <Trash2 size={13} />
                  </button>
                </div>
                <FormInput label="Nome" placeholder="Ex: AWS Solutions Architect" value={c.name}
                  onChange={(e) => onUpdateCert(c.id, 'name', e.target.value)} />
                <div className="grid grid-cols-2 gap-3">
                  <FormInput label="Instituição" placeholder="Ex: Amazon" value={c.institution}
                    onChange={(e) => onUpdateCert(c.id, 'institution', e.target.value)} />
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Ano</label>
                    <select value={c.year} onChange={(e) => onUpdateCert(c.id, 'year', e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent">
                      <option value="">Selecione</option>
                      {YEAR_OPTS.map((y) => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            ))}
            <button onClick={onAddCert}
              className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-rose-600 border-2 border-dashed border-rose-300 rounded-xl hover:bg-rose-50 transition-all">
              <Plus size={14} /> Adicionar certificação
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
