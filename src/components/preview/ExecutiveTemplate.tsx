import React from 'react';
import { Phone, Mail, Linkedin, Globe, MapPin, MessageCircle } from 'lucide-react';
import { Resume, LANGUAGE_LEVELS, LANGUAGE_LEVEL_PCT, EDUCATION_STATUS, SectionId } from '../../types/resume';

interface Props { resume: Resume }

const BLUE = '#0ea5e9';

function fmt(d: string) {
  if (!d) return '';
  const m = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
  const [y, mo] = d.split('-');
  return `${m[+mo - 1]}. ${y}`;
}

export function ExecutiveTemplate({ resume }: Props) {
  const { personalInfo: pi, sections } = resume;
  const sorted = [...sections].sort((a, b) => a.order - b.order);
  const visible = (id: SectionId) => sorted.find((s) => s.id === id)?.visible ?? false;

  const initials = pi.name
    ? pi.name.split(' ').slice(0, 2).map((w: string) => w[0]).join('').toUpperCase()
    : '?';

  return (
    <div
      id="resume-preview"
      className="w-full bg-white"
      style={{ fontFamily: "'Arial', 'Helvetica', sans-serif", minHeight: '297mm', fontSize: '11.5px', color: '#111827' }}
    >
      {/* ── HORIZONTAL BLUE TOP BAR ─────────────────────────────────────── */}
      <div style={{ background: BLUE, padding: '22px 28px', display: 'flex', alignItems: 'center', gap: '22px' }}>

        {/* Photo — left, circle */}
        <div style={{ flexShrink: 0 }}>
          {pi.showPhoto && pi.photo ? (
            <img
              src={pi.photo}
              alt={pi.name}
              style={{
                width: '84px', height: '84px', objectFit: 'cover',
                borderRadius: '50%',
                border: '3px solid rgba(255,255,255,0.45)',
                display: 'block',
              }}
            />
          ) : (
            <div style={{
              width: '84px', height: '84px', borderRadius: '50%',
              background: 'rgba(255,255,255,0.15)',
              border: '3px solid rgba(255,255,255,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span style={{ color: '#fff', fontSize: '24px', fontWeight: 900, opacity: 0.85 }}>{initials}</span>
            </div>
          )}
        </div>

        {/* Name + title */}
        <div style={{ flex: '0 0 auto', paddingRight: '22px', borderRight: '1px solid rgba(255,255,255,0.25)' }}>
          <h1 style={{ fontSize: '22px', fontWeight: 900, color: '#fff', lineHeight: 1.1, margin: 0 }}>
            {pi.name || <span style={{ opacity: 0.45, fontStyle: 'italic', fontWeight: 400 }}>Seu Nome</span>}
          </h1>
          {pi.jobTitle && (
            <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '11px', marginTop: '5px', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
              {pi.jobTitle}
            </p>
          )}
        </div>

        {/* Contact — right side, 2-column grid */}
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 20px' }}>
          {pi.email && <HdrItem icon={<Mail size={10} />} text={pi.email} />}
          {pi.phone && <HdrItem icon={<Phone size={10} />} text={pi.phone} />}
          {pi.whatsapp && pi.whatsapp !== pi.phone && <HdrItem icon={<MessageCircle size={10} />} text={pi.whatsapp} />}
          {(pi.city || pi.state) && <HdrItem icon={<MapPin size={10} />} text={[pi.city, pi.state].filter(Boolean).join(', ')} />}
          {pi.linkedin && <HdrItem icon={<Linkedin size={10} />} text={pi.linkedin} />}
          {pi.portfolio && <HdrItem icon={<Globe size={10} />} text={pi.portfolio} />}
        </div>
      </div>

      {/* Thin accent stripe */}
      <div style={{ height: '3px', background: 'linear-gradient(to right, #38bdf8, #0284c7)' }} />

      {/* ── BODY — two columns ────────────────────────────────────────────── */}
      <div style={{ display: 'flex', gap: 0, minHeight: 'calc(297mm - 131px)' }}>

        {/* Sidebar — left */}
        <div style={{ width: '185px', flexShrink: 0, padding: '20px 16px 20px 20px', background: '#f9fafb', borderRight: '1px solid #f3f4f6' }}>

          {visible('skills') && resume.skills.length > 0 && (
            <SideSection title="Competências">
              {resume.skills.map((s) => (
                <div key={s} style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', marginBottom: '5px' }}>
                  <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: BLUE, flexShrink: 0, marginTop: '4px' }} />
                  <span style={{ fontSize: '11px', color: '#374151', lineHeight: 1.4 }}>{s}</span>
                </div>
              ))}
            </SideSection>
          )}

          {visible('languages') && resume.languages.length > 0 && (
            <SideSection title="Idiomas">
              {resume.languages.map((l) => (
                <div key={l.id} style={{ marginBottom: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#111827' }}>{l.name || '—'}</span>
                    <span style={{ fontSize: '9px', color: '#9ca3af' }}>{LANGUAGE_LEVELS[l.level]}</span>
                  </div>
                  <div style={{ height: '4px', borderRadius: '2px', background: '#e5e7eb', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${LANGUAGE_LEVEL_PCT[l.level]}%`, background: BLUE, borderRadius: '2px' }} />
                  </div>
                </div>
              ))}
            </SideSection>
          )}

          {visible('certifications') && resume.certifications.length > 0 && (
            <SideSection title="Certificações">
              {resume.certifications.map((c) => (
                <div key={c.id} style={{ marginBottom: '8px' }}>
                  <p style={{ fontSize: '10.5px', fontWeight: 700, color: '#111827', lineHeight: 1.3 }}>{c.name}</p>
                  <p style={{ fontSize: '9.5px', color: '#6b7280' }}>{c.institution}{c.year ? ` · ${c.year}` : ''}</p>
                </div>
              ))}
            </SideSection>
          )}
        </div>

        {/* Main content */}
        <div style={{ flex: 1, padding: '20px 24px', minWidth: 0 }}>

          {sorted.map((section) => {
            if (!section.visible) return null;

            if (section.id === 'summary' && resume.summary) return (
              <Sec key="sum" title="Resumo Executivo">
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
                        <p style={{ color: '#4b5563', fontSize: '10.5px', marginTop: '2px' }}>
                          {[e.company, e.city, e.state].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                      <p style={{ color: '#9ca3af', fontSize: '10px', whiteSpace: 'nowrap', flexShrink: 0 }}>
                        {fmt(e.startDate)}{(e.startDate || e.endDate || e.current) ? ' – ' : ''}{e.current ? 'Atual' : fmt(e.endDate)}
                      </p>
                    </div>
                    {e.activities.filter(a => a.trim()).map((a, ai) => (
                      <div key={ai} style={{
                        display: 'flex', gap: '0', marginTop: '5px',
                        paddingLeft: '10px', borderLeft: `2px solid #7dd3fc`,
                        color: '#4b5563', lineHeight: '1.55',
                      }}>
                        <span style={{ paddingLeft: '6px' }}>{a}</span>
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
                      {e.endYear || e.startYear}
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

            if (section.id === 'additional' && resume.additionalInfo) return (
              <Sec key="add" title="Informações Adicionais">
                <p style={{ lineHeight: '1.65', color: '#374151' }}>{resume.additionalInfo}</p>
              </Sec>
            );

            return null;
          })}
        </div>
      </div>
    </div>
  );
}

function HdrItem({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '5px' }}>
      <span style={{ color: 'rgba(255,255,255,0.65)', flexShrink: 0, marginTop: '1px' }}>{icon}</span>
      <span style={{ color: 'rgba(255,255,255,0.88)', fontSize: '10px', lineHeight: 1.35, wordBreak: 'break-all' }}>{text}</span>
    </div>
  );
}

function SideSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '18px' }}>
      <p style={{ fontSize: '9.5px', fontWeight: 900, color: BLUE, textTransform: 'uppercase', letterSpacing: '1px', margin: '0 0 8px' }}>{title}</p>
      <div style={{ height: '1px', background: '#e5e7eb', marginBottom: '10px' }} />
      {children}
    </div>
  );
}

function Sec({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
        <h2 style={{ fontSize: '11px', fontWeight: 900, color: '#111827', textTransform: 'uppercase', letterSpacing: '0.8px', margin: 0, whiteSpace: 'nowrap' }}>
          {title}
        </h2>
        <div style={{ flex: 1, height: '2px', background: BLUE, opacity: 0.2, borderRadius: '1px' }} />
      </div>
      <div style={{ fontSize: '11.5px', lineHeight: '1.5' }}>{children}</div>
    </div>
  );
}
