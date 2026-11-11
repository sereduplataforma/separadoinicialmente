import React from 'react';
import { Linkedin, Globe } from 'lucide-react';
import {
  Resume,
  LANGUAGE_LEVELS,
  LANGUAGE_LEVEL_PCT,
  EDUCATION_STATUS,
  SectionId,
} from '../../types/resume';

interface Props { resume: Resume }

const BLUE = '#0ea5e9';
const BLUE_DARK = '#0284c7';

function fmt(d: string) {
  if (!d) return '';
  const m = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
  const [y, mo] = d.split('-');
  return `${m[+mo - 1]}/${y}`;
}

export function ModernTemplate({ resume }: Props) {
  const { personalInfo: pi, sections } = resume;
  const sorted = [...sections].sort((a, b) => a.order - b.order);
  const visible = (id: SectionId) => sorted.find((s) => s.id === id)?.visible ?? false;

  const objetivo = pi.objective || pi.jobTitle;
  const cityState = [pi.city, pi.state].filter(Boolean).join('-');
  const ageMStatus = [pi.age ? `${pi.age} anos` : '', pi.maritalStatus].filter(Boolean).join(', ');

  return (
    <div
      id="resume-preview"
      className="w-full bg-white"
      style={{
        fontFamily: "'Arial', 'Helvetica', sans-serif",
        display: 'flex',
        fontSize: '11.5px',
        minHeight: '297mm',
        alignItems: 'stretch',
        WebkitPrintColorAdjust: 'exact',
        printColorAdjust: 'exact',
      } as React.CSSProperties}
    >
      {/* ── LEFT SIDEBAR — blue, full height ───────────────────────────────── */}
      <div style={{
        width: '195px',
        flexShrink: 0,
        background: `linear-gradient(180deg, ${BLUE} 0%, ${BLUE_DARK} 100%)`,
        display: 'flex',
        flexDirection: 'column',
        WebkitPrintColorAdjust: 'exact',
        printColorAdjust: 'exact',
      } as React.CSSProperties}>

        {/* Photo */}
        {pi.showPhoto && pi.photo && (
          <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '28px', paddingBottom: '14px' }}>
            <img
              src={pi.photo}
              alt={pi.name}
              style={{
                width: '90px', height: '90px', objectFit: 'cover',
                borderRadius: '50%',
                border: '3px solid rgba(255,255,255,0.45)',
                display: 'block',
              }}
            />
          </div>
        )}

        {/* Name */}
        <div style={{ padding: pi.showPhoto && pi.photo ? '0 16px 14px' : '28px 16px 14px', textAlign: 'center' }}>
          <p style={{
            color: '#fff',
            fontSize: '16px',
            fontWeight: 900,
            lineHeight: 1.2,
            margin: 0,
            letterSpacing: '-0.2px',
          }}>
            {pi.name || <span style={{ opacity: 0.4, fontStyle: 'italic', fontWeight: 400, fontSize: '14px' }}>Seu Nome</span>}
          </p>
        </div>

        {/* Divider */}
        <div style={{ height: '1px', background: 'rgba(255,255,255,0.22)', margin: '0 14px 12px' }} />

        {/* Compact contact block */}
        <div style={{ padding: '0 16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {pi.address && <ContactLine text={pi.address} />}
          {cityState && <ContactLine text={cityState} />}
          {ageMStatus && <ContactLine text={ageMStatus} />}
          {pi.email && <ContactLine label="E-mail" text={pi.email} />}
          {pi.phone && <ContactLine label="Telefone" text={pi.phone} />}
          {pi.whatsapp && pi.whatsapp !== pi.phone && <ContactLine label="WhatsApp" text={pi.whatsapp} />}
          {pi.linkedin && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', marginTop: '2px' }}>
              <Linkedin size={10} style={{ color: 'rgba(255,255,255,0.6)', flexShrink: 0, marginTop: '2px' }} />
              <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: '10px', lineHeight: 1.4, wordBreak: 'break-all' }}>{pi.linkedin}</span>
            </div>
          )}
          {pi.portfolio && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', marginTop: '2px' }}>
              <Globe size={10} style={{ color: 'rgba(255,255,255,0.6)', flexShrink: 0, marginTop: '2px' }} />
              <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: '10px', lineHeight: 1.4, wordBreak: 'break-all' }}>{pi.portfolio}</span>
            </div>
          )}
        </div>

        {/* Skills */}
        {visible('skills') && resume.skills.length > 0 && (
          <div style={{ padding: '18px 16px 0' }}>
            <SideHeading label="Habilidades" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
              {resume.skills.map((s) => (
                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'rgba(255,255,255,0.55)', flexShrink: 0 }} />
                  <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: '10.5px', lineHeight: 1.4 }}>{s}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Languages */}
        {visible('languages') && resume.languages.length > 0 && (
          <div style={{ padding: '18px 16px 0' }}>
            <SideHeading label="Idiomas" />
            {resume.languages.map((l) => (
              <div key={l.id} style={{ marginBottom: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ color: '#fff', fontSize: '10.5px', fontWeight: 700 }}>{l.name || '—'}</span>
                  <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '9px' }}>{LANGUAGE_LEVELS[l.level]}</span>
                </div>
                <div style={{ height: '4px', borderRadius: '2px', background: 'rgba(255,255,255,0.2)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${LANGUAGE_LEVEL_PCT[l.level]}%`, background: '#fff', borderRadius: '2px' }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Fills remaining height so sidebar always goes to bottom */}
        <div style={{ flexGrow: 1 }} />
      </div>

      {/* ── MAIN CONTENT ───────────────────────────────────────────────────── */}
      <div style={{ flex: 1, padding: '28px 22px 28px 22px', minWidth: 0 }}>

        {/* OBJETIVO — shown before all sections */}
        {objetivo && (
          <Sec title="Objetivo">
            <p style={{ lineHeight: '1.55', color: '#111827', fontWeight: 600, fontSize: '12px' }}>{objetivo}</p>
          </Sec>
        )}

        {sorted.map((section) => {
          if (!section.visible) return null;

          if (section.id === 'summary' && resume.summary) return (
            <Sec key="sum" title="Resumo Profissional">
              <p style={{ lineHeight: '1.65', color: '#374151' }}>{resume.summary}</p>
            </Sec>
          );

          if (section.id === 'experience' && resume.experience.length > 0) return (
            <Sec key="exp" title="Experiência Profissional">
              {resume.experience.map((e, idx) => (
                <div key={e.id} style={{ marginBottom: idx < resume.experience.length - 1 ? '14px' : 0 }}>
                  {idx > 0 && <div style={{ height: '1px', background: '#f3f4f6', marginBottom: '14px' }} />}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                    <div>
                      <p style={{ fontWeight: 800, color: '#111827', fontSize: '12px' }}>{e.role || '—'}</p>
                      <p style={{ color: BLUE, fontSize: '10.5px', fontWeight: 600, marginTop: '2px' }}>
                        {[e.company, e.city, e.state].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                    <p style={{ color: '#9ca3af', fontSize: '10px', whiteSpace: 'nowrap', flexShrink: 0 }}>
                      {fmt(e.startDate)}{(e.startDate || e.endDate || e.current) ? ' – ' : ''}{e.current ? 'atual' : fmt(e.endDate)}
                    </p>
                  </div>
                  {e.activities.filter(a => a.trim()).map((a, ai) => (
                    <div key={ai} style={{ display: 'flex', gap: '6px', marginTop: '4px', color: '#4b5563', lineHeight: '1.55' }}>
                      <span style={{ color: BLUE, flexShrink: 0, marginTop: '1px' }}>•</span>
                      <span>{a}</span>
                    </div>
                  ))}
                </div>
              ))}
            </Sec>
          );

          if (section.id === 'education' && resume.education.length > 0) return (
            <Sec key="edu" title="Formação Acadêmica">
              {resume.education.map((e) => (
                <div key={e.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '8px' }}>
                  <div>
                    <p style={{ fontWeight: 800, color: '#111827', fontSize: '12px' }}>{e.course || '—'}</p>
                    <p style={{ color: '#4b5563', fontSize: '10.5px', marginTop: '1px' }}>{e.institution}{e.city ? ` · ${e.city}` : ''}</p>
                    <p style={{ color: '#9ca3af', fontSize: '10px' }}>{EDUCATION_STATUS[e.status]}</p>
                  </div>
                  <p style={{ color: '#9ca3af', fontSize: '10px', whiteSpace: 'nowrap', flexShrink: 0 }}>
                    {e.startYear}{e.startYear && e.endYear ? ' – ' : ''}{e.endYear}
                  </p>
                </div>
              ))}
            </Sec>
          );

          if (section.id === 'courses' && resume.courses.length > 0) return (
            <Sec key="courses" title="Cursos">
              {resume.courses.map((c) => (
                <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '5px' }}>
                  <div>
                    <span style={{ fontWeight: 700, color: '#111827' }}>{c.name}</span>
                    {c.institution && <span style={{ color: '#4b5563' }}> — {c.institution}</span>}
                    {c.hours && <span style={{ color: '#9ca3af', fontSize: '10px' }}> · {c.hours}h</span>}
                  </div>
                  {c.year && <span style={{ color: '#9ca3af', fontSize: '10px', flexShrink: 0 }}>{c.year}</span>}
                </div>
              ))}
            </Sec>
          );

          if (section.id === 'certifications' && resume.certifications.length > 0) return (
            <Sec key="cert" title="Certificações">
              {resume.certifications.map((c) => (
                <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '5px' }}>
                  <div>
                    <span style={{ fontWeight: 700, color: '#111827' }}>{c.name}</span>
                    {c.institution && <span style={{ color: '#4b5563' }}> — {c.institution}</span>}
                  </div>
                  {c.year && <span style={{ color: '#9ca3af', fontSize: '10px', flexShrink: 0 }}>{c.year}</span>}
                </div>
              ))}
            </Sec>
          );

          if (section.id === 'additional' && resume.additionalInfo) return (
            <Sec key="add" title="Informações Adicionais">
              <p style={{ lineHeight: '1.65', color: '#4b5563' }}>{resume.additionalInfo}</p>
            </Sec>
          );

          return null;
        })}

        {/* Empty state */}
        {!objetivo && !resume.summary && resume.experience.length === 0 && resume.education.length === 0 && (
          <p style={{ color: '#d1d5db', textAlign: 'center', marginTop: '40px' }}>
            Preencha o formulário para visualizar seu currículo.
          </p>
        )}
      </div>
    </div>
  );
}

function ContactLine({ label, text }: { label?: string; text: string }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '2px', lineHeight: 1.45 }}>
      {label && (
        <span style={{
          color: 'rgba(255,255,255,0.6)',
          fontSize: '9.5px',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.4px',
          flexShrink: 0,
        }}>
          {label}:
        </span>
      )}
      <span style={{
        color: 'rgba(255,255,255,0.92)',
        fontSize: '10.5px',
        lineHeight: 1.45,
        wordBreak: 'break-word',
      }}>
        {text}
      </span>
    </div>
  );
}

function SideHeading({ label }: { label: string }) {
  return (
    <div style={{ marginBottom: '10px' }}>
      <p style={{ fontSize: '9.5px', fontWeight: 900, color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase', letterSpacing: '1px', margin: '0 0 6px' }}>{label}</p>
      <div style={{ height: '1px', background: 'rgba(255,255,255,0.15)' }} />
    </div>
  );
}

function Sec({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '9px' }}>
        <div style={{ width: '3px', height: '15px', borderRadius: '2px', background: BLUE, flexShrink: 0 }} />
        <h2 style={{ fontSize: '11px', fontWeight: 900, color: '#111827', textTransform: 'uppercase', letterSpacing: '0.8px', margin: 0 }}>
          {title}
        </h2>
        <div style={{ flex: 1, height: '1px', background: '#f3f4f6' }} />
      </div>
      <div style={{ fontSize: '11.5px', lineHeight: '1.5' }}>{children}</div>
    </div>
  );
}
