import React from 'react';
import { Phone, Mail, MapPin, Linkedin, Globe } from 'lucide-react';
import { Resume, LANGUAGE_LEVELS, LANGUAGE_LEVEL_PCT, EDUCATION_STATUS, SectionId } from '../../types/resume';

interface Props { resume: Resume }

const BLUE = '#0ea5e9';

function fmt(d: string) {
  if (!d) return '';
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const [y, m] = d.split('-');
  return `${months[+m - 1]}/${y}`;
}

export function MinimalTemplate({ resume }: Props) {
  const { personalInfo: pi, sections } = resume;
  const sorted = [...sections].sort((a, b) => a.order - b.order);
  const visible = (id: SectionId) => sorted.find((s) => s.id === id)?.visible ?? false;

  return (
    <div
      id="resume-preview"
      className="w-full bg-white"
      style={{ fontFamily: "'Arial', 'Helvetica', sans-serif", fontSize: '12px', color: '#1e293b', minHeight: '297mm' }}
    >
      {/* Header — sky blue */}
      <div style={{ background: BLUE, padding: '28px 32px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '20px' }}>
          {pi.showPhoto && pi.photo && (
            <img
              src={pi.photo}
              alt={pi.name}
              style={{ width: '84px', height: '84px', objectFit: 'cover', borderRadius: '50%', flexShrink: 0, border: '3px solid rgba(255,255,255,0.45)' }}
            />
          )}
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: '26px', fontWeight: 900, color: '#fff', lineHeight: 1.1, margin: '0 0 3px' }}>
              {pi.name || <span style={{ fontStyle: 'italic', opacity: 0.5, fontWeight: 400 }}>Seu Nome</span>}
            </h1>
            {pi.objective && (
              <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '11.5px', margin: '0 0 3px', fontStyle: 'italic' }}>{pi.objective}</p>
            )}
            {pi.jobTitle && (
              <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '13.5px', fontWeight: 700, margin: '0 0 10px' }}>{pi.jobTitle}</p>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 18px' }}>
              {pi.email && <Ci icon={<Mail size={12} />} text={pi.email} />}
              {pi.phone && <Ci icon={<Phone size={12} />} text={pi.phone} />}
              {pi.address && <Ci icon={<MapPin size={12} />} text={pi.address} />}
              {(pi.city || pi.state) && <Ci icon={<MapPin size={12} />} text={[pi.city, pi.state].filter(Boolean).join(', ')} />}
              {pi.age && <Ci icon={<span style={{ fontSize: '12px', opacity: 0.8, lineHeight: 1 }}>◆</span>} text={`${pi.age} anos`} />}
              {pi.maritalStatus && <Ci icon={<span style={{ fontSize: '12px', opacity: 0.8, lineHeight: 1 }}>◆</span>} text={pi.maritalStatus} />}
              {pi.linkedin && <Ci icon={<Linkedin size={12} />} text={pi.linkedin} />}
              {pi.portfolio && <Ci icon={<Globe size={12} />} text={pi.portfolio} />}
            </div>
          </div>
        </div>
      </div>

      {/* Accent stripe */}
      <div style={{ height: '3px', background: 'linear-gradient(to right, #38bdf8, #0284c7)' }} />

      {/* Body */}
      <div style={{ padding: '24px 32px', display: 'flex', gap: '28px' }}>
        {/* Main */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {sorted.map((section) => {
            if (!section.visible) return null;

            if (section.id === 'summary' && resume.summary) return (
              <Sec key="summary" title="Resumo">
                <p style={{ lineHeight: '1.65', color: '#475569' }}>{resume.summary}</p>
              </Sec>
            );

            if (section.id === 'experience' && resume.experience.length > 0) return (
              <Sec key="exp" title="Experiência Profissional">
                {resume.experience.map((e, idx) => (
                  <div key={e.id}>
                    {idx > 0 && <div style={{ height: '1px', background: '#f1f5f9', margin: '10px 0' }} />}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                      <div>
                        <p style={{ fontWeight: 700, color: '#1e293b' }}>{e.role || '—'}</p>
                        <p style={{ color: BLUE, fontSize: '11px', fontWeight: 600, marginTop: '2px' }}>
                          {[e.company, e.city].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                      <p style={{ color: '#94a3b8', fontSize: '10px', whiteSpace: 'nowrap', flexShrink: 0 }}>
                        {fmt(e.startDate)}{(e.startDate || e.endDate || e.current) ? ' – ' : ''}{e.current ? 'atual' : fmt(e.endDate)}
                      </p>
                    </div>
                    {e.activities.filter(a => a.trim()).map((a, ai) => (
                      <div key={ai} style={{ display: 'flex', gap: '6px', marginTop: '4px', color: '#475569', lineHeight: '1.5' }}>
                        <span style={{ color: BLUE, flexShrink: 0 }}>•</span><span>{a}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </Sec>
            );

            if (section.id === 'education' && resume.education.length > 0) return (
              <Sec key="edu" title="Formação Acadêmica">
                {resume.education.map((e) => (
                  <div key={e.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '10px' }}>
                    <div>
                      <p style={{ fontWeight: 700, color: '#1e293b' }}>{e.course || '—'}</p>
                      <p style={{ color: '#64748b', fontSize: '11px' }}>{e.institution}{e.city ? ` · ${e.city}` : ''}</p>
                      <p style={{ color: '#94a3b8', fontSize: '10px' }}>{EDUCATION_STATUS[e.status]}</p>
                    </div>
                    <p style={{ color: '#94a3b8', fontSize: '10px', whiteSpace: 'nowrap', flexShrink: 0 }}>
                      {e.startYear}{e.startYear && e.endYear ? ' – ' : ''}{e.endYear}
                    </p>
                  </div>
                ))}
              </Sec>
            );

            if (section.id === 'courses' && resume.courses.length > 0) return (
              <Sec key="courses" title="Cursos">
                {resume.courses.map((c) => (
                  <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <div>
                      <span style={{ fontWeight: 600 }}>{c.name}</span>
                      {c.institution && <span style={{ color: '#64748b', marginLeft: '4px' }}>— {c.institution}</span>}
                    </div>
                    {c.year && <span style={{ color: '#94a3b8', fontSize: '10px' }}>{c.year}</span>}
                  </div>
                ))}
              </Sec>
            );

            if (section.id === 'additional' && resume.additionalInfo) return (
              <Sec key="add" title="Informações Adicionais">
                <p style={{ lineHeight: '1.6', color: '#475569' }}>{resume.additionalInfo}</p>
              </Sec>
            );

            return null;
          })}
        </div>

        {/* Sidebar */}
        {(visible('skills') || visible('languages')) && (
          <div style={{ width: '155px', flexShrink: 0, paddingLeft: '20px', borderLeft: '2px solid #e2e8f0' }}>
            {visible('skills') && resume.skills.length > 0 && (
              <div style={{ marginBottom: '20px' }}>
                <p style={{ fontSize: '10px', fontWeight: 900, color: BLUE, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>Habilidades</p>
                {resume.skills.map((s) => (
                  <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                    <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: BLUE, flexShrink: 0 }} />
                    <span style={{ fontSize: '11px', color: '#475569' }}>{s}</span>
                  </div>
                ))}
              </div>
            )}

            {visible('languages') && resume.languages.length > 0 && (
              <div>
                <p style={{ fontSize: '10px', fontWeight: 900, color: BLUE, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>Idiomas</p>
                {resume.languages.map((l) => (
                  <div key={l.id} style={{ marginBottom: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700 }}>{l.name || '—'}</span>
                      <span style={{ fontSize: '9px', color: '#94a3b8' }}>{LANGUAGE_LEVELS[l.level]}</span>
                    </div>
                    <div style={{ height: '4px', borderRadius: '2px', background: '#e2e8f0', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${LANGUAGE_LEVEL_PCT[l.level]}%`, background: BLUE, borderRadius: '2px' }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Ci({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'rgba(255,255,255,0.9)', fontSize: '11.5px', fontFamily: "'Arial', 'Helvetica', sans-serif" }}>
      <span style={{ opacity: 0.75, display: 'flex', alignItems: 'center' }}>{icon}</span>{text}
    </span>
  );
}

function Sec({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
        <h2 style={{ fontSize: '10.5px', fontWeight: 900, color: BLUE, textTransform: 'uppercase', letterSpacing: '1px', margin: 0, whiteSpace: 'nowrap' }}>
          {title}
        </h2>
        <div style={{ flex: 1, height: '1.5px', background: '#e2e8f0' }} />
      </div>
      <div style={{ fontSize: '12px', lineHeight: '1.5' }}>{children}</div>
    </div>
  );
}
