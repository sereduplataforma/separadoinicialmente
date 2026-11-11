import React from 'react';
import { Phone, Mail, MapPin, Linkedin, Globe } from 'lucide-react';
import { Resume, LANGUAGE_LEVELS, LANGUAGE_LEVEL_PCT, EDUCATION_STATUS, SectionId } from '../../types/resume';

interface Props { resume: Resume }

const BLUE = '#0ea5e9';
const LIGHT_BLUE = '#38bdf8';

function fmt(d: string) {
  if (!d) return '';
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const [y, m] = d.split('-');
  return `${months[+m - 1]}/${y}`;
}

export function CreativeTemplate({ resume }: Props) {
  const { personalInfo: pi, sections } = resume;
  const sorted = [...sections].sort((a, b) => a.order - b.order);
  const visible = (id: SectionId) => sorted.find((s) => s.id === id)?.visible ?? false;

  return (
    <div
      id="resume-preview"
      className="w-full bg-white"
      style={{ fontFamily: "'Arial', 'Helvetica', sans-serif", minHeight: '297mm', fontSize: '12px', display: 'flex' }}
    >
      {/* Left sidebar — sky blue gradient */}
      <div style={{ width: '210px', flexShrink: 0, background: `linear-gradient(160deg, #0284c7 0%, ${BLUE} 100%)`, padding: '28px 18px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

        {/* Photo */}
        {pi.showPhoto && pi.photo ? (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <img
              src={pi.photo}
              alt={pi.name}
              style={{ width: '88px', height: '88px', objectFit: 'cover', borderRadius: '50%', border: '3px solid rgba(255,255,255,0.4)' }}
            />
          </div>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: '88px', height: '88px', borderRadius: '50%', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#fff', fontSize: '28px', fontWeight: 900, opacity: 0.7 }}>
                {pi.name ? pi.name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase() : '?'}
              </span>
            </div>
          </div>
        )}

        {/* Name + title */}
        <div>
          <h1 style={{ fontSize: '17px', fontWeight: 900, color: '#fff', lineHeight: 1.2, margin: 0 }}>
            {pi.name || <span style={{ opacity: 0.5, fontStyle: 'italic' }}>Seu Nome</span>}
          </h1>
          {pi.jobTitle && <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '10.5px', marginTop: '4px' }}>{pi.jobTitle}</p>}
        </div>

        {/* Contact */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
          {pi.email && <SideItem icon={<Mail size={10} />} text={pi.email} />}
          {pi.phone && <SideItem icon={<Phone size={10} />} text={pi.phone} />}
          {(pi.city || pi.state) && <SideItem icon={<MapPin size={10} />} text={[pi.city, pi.state].filter(Boolean).join(', ')} />}
          {pi.linkedin && <SideItem icon={<Linkedin size={10} />} text={pi.linkedin} />}
          {pi.portfolio && <SideItem icon={<Globe size={10} />} text={pi.portfolio} />}
        </div>

        {/* Skills */}
        {visible('skills') && resume.skills.length > 0 && (
          <div>
            <SideHeading label="Habilidades" />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '8px' }}>
              {resume.skills.map((s) => (
                <span key={s} style={{ fontSize: '10px', padding: '2px 8px', background: 'rgba(255,255,255,0.2)', color: '#fff', borderRadius: '20px' }}>{s}</span>
              ))}
            </div>
          </div>
        )}

        {/* Languages */}
        {visible('languages') && resume.languages.length > 0 && (
          <div>
            <SideHeading label="Idiomas" />
            {resume.languages.map((l) => (
              <div key={l.id} style={{ marginTop: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#fff' }}>{l.name || '—'}</span>
                  <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.7)' }}>{LANGUAGE_LEVELS[l.level]}</span>
                </div>
                <div style={{ height: '4px', borderRadius: '2px', background: 'rgba(255,255,255,0.2)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${LANGUAGE_LEVEL_PCT[l.level]}%`, background: '#fff', borderRadius: '2px' }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main content */}
      <div style={{ flex: 1, padding: '28px 24px', minWidth: 0 }}>
        {sorted.map((section) => {
          if (!section.visible) return null;

          if (section.id === 'summary' && resume.summary) return (
            <Sec key="sum" title="Sobre Mim">
              <p style={{ lineHeight: '1.65', color: '#475569' }}>{resume.summary}</p>
            </Sec>
          );

          if (section.id === 'experience' && resume.experience.length > 0) return (
            <Sec key="exp" title="Experiência Profissional">
              {resume.experience.map((e, idx) => (
                <div key={e.id} style={{ marginBottom: '14px', paddingLeft: '12px', borderLeft: `2px solid ${LIGHT_BLUE}` }}>
                  {idx > 0 && <div style={{ height: '1px', background: '#f1f5f9', margin: '-6px 0 10px -12px', borderLeft: 'none' }} />}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <p style={{ fontWeight: 700, color: '#1e293b' }}>{e.role || '—'}</p>
                      <p style={{ color: BLUE, fontSize: '11px', fontWeight: 600 }}>{[e.company, e.city].filter(Boolean).join(' · ')}</p>
                    </div>
                    <p style={{ color: '#94a3b8', fontSize: '10px', whiteSpace: 'nowrap', flexShrink: 0 }}>
                      {fmt(e.startDate)}{(e.startDate || e.endDate || e.current) ? ' – ' : ''}{e.current ? 'atual' : fmt(e.endDate)}
                    </p>
                  </div>
                  {e.activities.filter(a => a.trim()).map((a, ai) => (
                    <div key={ai} style={{ display: 'flex', gap: '6px', marginTop: '4px', color: '#475569', lineHeight: '1.5', fontSize: '11.5px' }}>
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
                <div key={e.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px', paddingLeft: '12px', borderLeft: `2px solid #7dd3fc` }}>
                  <div>
                    <p style={{ fontWeight: 700, color: '#1e293b' }}>{e.course || '—'}</p>
                    <p style={{ fontSize: '11px', color: '#64748b' }}>{e.institution}</p>
                    <p style={{ fontSize: '10px', color: '#94a3b8' }}>{EDUCATION_STATUS[e.status]}</p>
                  </div>
                  <p style={{ fontSize: '10px', color: '#94a3b8', whiteSpace: 'nowrap', flexShrink: 0 }}>{e.endYear || e.startYear}</p>
                </div>
              ))}
            </Sec>
          );

          if (section.id === 'courses' && resume.courses.length > 0) return (
            <Sec key="courses" title="Cursos">
              {resume.courses.map((c) => (
                <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <div>
                    <span style={{ fontWeight: 600, fontSize: '11.5px' }}>{c.name}</span>
                    {c.institution && <span style={{ color: '#64748b', marginLeft: '4px', fontSize: '11px' }}>— {c.institution}</span>}
                    {c.hours && <span style={{ color: '#94a3b8', fontSize: '10px' }}> · {c.hours}h</span>}
                  </div>
                  {c.year && <span style={{ fontSize: '10px', color: '#94a3b8', flexShrink: 0 }}>{c.year}</span>}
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
    </div>
  );
}

function SideItem({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <span style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', color: 'rgba(255,255,255,0.85)', fontSize: '10.5px', lineHeight: '1.3', wordBreak: 'break-all' }}>
      <span style={{ marginTop: '1px', opacity: 0.7, flexShrink: 0 }}>{icon}</span>{text}
    </span>
  );
}

function SideHeading({ label }: { label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <p style={{ fontSize: '9.5px', fontWeight: 900, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '1px', margin: 0 }}>{label}</p>
      <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.2)' }} />
    </div>
  );
}

function Sec({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
        <div style={{ width: '8px', height: '8px', borderRadius: '2px', background: BLUE, transform: 'rotate(45deg)', flexShrink: 0 }} />
        <h2 style={{ fontSize: '10.5px', fontWeight: 900, color: BLUE, textTransform: 'uppercase', letterSpacing: '1px', margin: 0 }}>
          {title}
        </h2>
        <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }} />
      </div>
      <div style={{ fontSize: '12px', lineHeight: '1.5' }}>{children}</div>
    </div>
  );
}
