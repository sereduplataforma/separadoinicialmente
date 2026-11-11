import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabase';
import {
  Resume,
  DEFAULT_RESUME,
  SectionId,
  Experience,
  Education,
  Course,
  Certification,
  Language,
  PersonalInfo,
  SocialLinks,
  TemplateId,
} from '../types/resume';

function generateId() {
  return crypto.randomUUID();
}

function newExperience(): Experience {
  return {
    id: generateId(),
    company: '',
    role: '',
    city: '',
    state: '',
    startDate: '',
    endDate: '',
    current: false,
    activities: [''],
  };
}

function newEducation(): Education {
  return {
    id: generateId(),
    institution: '',
    course: '',
    city: '',
    startYear: '',
    endYear: '',
    status: 'completed',
  };
}

function newCourse(): Course {
  return { id: generateId(), name: '', institution: '', hours: '', year: '' };
}

function newCertification(): Certification {
  return { id: generateId(), name: '', institution: '', year: '' };
}

function newLanguage(): Language {
  return { id: generateId(), name: '', level: 'basic' };
}

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export function useResume(resumeId: string) {
  const [resume, setResume] = useState<Resume | null>(null);
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load resume from Supabase on mount
  useEffect(() => {
    if (!resumeId) return;
    const init = async () => {
      const { data, error } = await supabase
        .from('resumes')
        .select('id, share_id, data')
        .eq('id', resumeId)
        .maybeSingle();

      if (!error && data) {
        setResume({ id: data.id, shareId: data.share_id, ...data.data });
      }
      setLoading(false);
    };
    init();
  }, [resumeId]);

  // Debounced auto-save
  const schedulesSave = useCallback((updated: Resume) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    setSaveStatus('saving');
    saveTimer.current = setTimeout(async () => {
      const { id, shareId, ...data } = updated;
      const { error } = await supabase
        .from('resumes')
        .update({ data })
        .eq('id', id);
      setSaveStatus(error ? 'error' : 'saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    }, 800);
  }, []);

  const update = useCallback(
    (updater: (prev: Resume) => Resume) => {
      setResume((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        schedulesSave(next);
        return next;
      });
    },
    [schedulesSave]
  );

  // Personal info
  const updatePersonalInfo = useCallback(
    (field: keyof PersonalInfo, value: string | boolean | null) => {
      update((r) => ({ ...r, personalInfo: { ...r.personalInfo, [field]: value } }));
    },
    [update]
  );

  // Summary
  const updateSummary = useCallback(
    (summary: string) => update((r) => ({ ...r, summary })),
    [update]
  );

  // Experience
  const addExperience = useCallback(
    () => update((r) => ({ ...r, experience: [...r.experience, newExperience()] })),
    [update]
  );
  const updateExperience = useCallback(
    (id: string, field: keyof Experience, value: unknown) => {
      update((r) => ({
        ...r,
        experience: r.experience.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
      }));
    },
    [update]
  );
  const updateExperienceActivity = useCallback(
    (expId: string, index: number, value: string) => {
      update((r) => ({
        ...r,
        experience: r.experience.map((e) =>
          e.id === expId
            ? { ...e, activities: e.activities.map((a, i) => (i === index ? value : a)) }
            : e
        ),
      }));
    },
    [update]
  );
  const addExperienceActivity = useCallback(
    (expId: string) => {
      update((r) => ({
        ...r,
        experience: r.experience.map((e) =>
          e.id === expId ? { ...e, activities: [...e.activities, ''] } : e
        ),
      }));
    },
    [update]
  );
  const insertExperienceActivity = useCallback(
    (expId: string, text: string) => {
      update((r) => ({
        ...r,
        experience: r.experience.map((e) => {
          if (e.id !== expId) return e;
          const acts = [...e.activities];
          const lastIdx = acts.length - 1;
          if (lastIdx >= 0 && !acts[lastIdx].trim()) {
            acts[lastIdx] = text;
            return { ...e, activities: acts };
          }
          return { ...e, activities: [...acts, text] };
        }),
      }));
    },
    [update]
  );
  const removeExperienceActivity = useCallback(
    (expId: string, index: number) => {
      update((r) => ({
        ...r,
        experience: r.experience.map((e) =>
          e.id === expId
            ? { ...e, activities: e.activities.filter((_, i) => i !== index) }
            : e
        ),
      }));
    },
    [update]
  );
  const removeExperience = useCallback(
    (id: string) =>
      update((r) => ({ ...r, experience: r.experience.filter((e) => e.id !== id) })),
    [update]
  );
  const moveExperience = useCallback(
    (id: string, dir: -1 | 1) => {
      update((r) => {
        const arr = [...r.experience];
        const idx = arr.findIndex((e) => e.id === id);
        const next = idx + dir;
        if (next < 0 || next >= arr.length) return r;
        [arr[idx], arr[next]] = [arr[next], arr[idx]];
        return { ...r, experience: arr };
      });
    },
    [update]
  );
  const duplicateExperience = useCallback(
    (id: string) => {
      update((r) => {
        const idx = r.experience.findIndex((e) => e.id === id);
        if (idx === -1) return r;
        const copy = { ...r.experience[idx], id: generateId() };
        const arr = [...r.experience];
        arr.splice(idx + 1, 0, copy);
        return { ...r, experience: arr };
      });
    },
    [update]
  );

  // Education
  const addEducation = useCallback(
    () => update((r) => ({ ...r, education: [...r.education, newEducation()] })),
    [update]
  );
  const updateEducation = useCallback(
    (id: string, field: keyof Education, value: string) => {
      update((r) => ({
        ...r,
        education: r.education.map((e) => (e.id === id ? { ...e, [field]: value } : e)),
      }));
    },
    [update]
  );
  const removeEducation = useCallback(
    (id: string) =>
      update((r) => ({ ...r, education: r.education.filter((e) => e.id !== id) })),
    [update]
  );

  // Courses
  const addCourse = useCallback(
    () => update((r) => ({ ...r, courses: [...r.courses, newCourse()] })),
    [update]
  );
  const updateCourse = useCallback(
    (id: string, field: keyof Course, value: string) => {
      update((r) => ({
        ...r,
        courses: r.courses.map((c) => (c.id === id ? { ...c, [field]: value } : c)),
      }));
    },
    [update]
  );
  const removeCourse = useCallback(
    (id: string) => update((r) => ({ ...r, courses: r.courses.filter((c) => c.id !== id) })),
    [update]
  );

  // Certifications
  const addCertification = useCallback(
    () => update((r) => ({ ...r, certifications: [...r.certifications, newCertification()] })),
    [update]
  );
  const updateCertification = useCallback(
    (id: string, field: keyof Certification, value: string) => {
      update((r) => ({
        ...r,
        certifications: r.certifications.map((c) =>
          c.id === id ? { ...c, [field]: value } : c
        ),
      }));
    },
    [update]
  );
  const removeCertification = useCallback(
    (id: string) =>
      update((r) => ({
        ...r,
        certifications: r.certifications.filter((c) => c.id !== id),
      })),
    [update]
  );

  // Skills
  const addSkill = useCallback(
    (skill: string) => {
      update((r) => {
        if (r.skills.includes(skill)) return r;
        return { ...r, skills: [...r.skills, skill] };
      });
    },
    [update]
  );
  const removeSkill = useCallback(
    (skill: string) =>
      update((r) => ({ ...r, skills: r.skills.filter((s) => s !== skill) })),
    [update]
  );

  // Languages
  const addLanguage = useCallback(
    () => update((r) => ({ ...r, languages: [...r.languages, newLanguage()] })),
    [update]
  );
  const updateLanguage = useCallback(
    (id: string, field: keyof Language, value: string) => {
      update((r) => ({
        ...r,
        languages: r.languages.map((l) => (l.id === id ? { ...l, [field]: value } : l)),
      }));
    },
    [update]
  );
  const removeLanguage = useCallback(
    (id: string) =>
      update((r) => ({ ...r, languages: r.languages.filter((l) => l.id !== id) })),
    [update]
  );

  // Additional info
  const updateAdditionalInfo = useCallback(
    (additionalInfo: string) => update((r) => ({ ...r, additionalInfo })),
    [update]
  );

  // Social links
  const updateSocialLinks = useCallback(
    (field: keyof SocialLinks, value: string) => {
      update((r) => ({ ...r, socialLinks: { ...r.socialLinks, [field]: value } }));
    },
    [update]
  );

  // Sections visibility + order
  const toggleSection = useCallback(
    (id: SectionId) => {
      update((r) => ({
        ...r,
        sections: r.sections.map((s) =>
          s.id === id ? { ...s, visible: !s.visible } : s
        ),
      }));
    },
    [update]
  );
  const moveSection = useCallback(
    (id: SectionId, dir: -1 | 1) => {
      update((r) => {
        const sorted = [...r.sections].sort((a, b) => a.order - b.order);
        const idx = sorted.findIndex((s) => s.id === id);
        const next = idx + dir;
        if (next < 0 || next >= sorted.length) return r;
        const newOrder = [...sorted];
        [newOrder[idx], newOrder[next]] = [newOrder[next], newOrder[idx]];
        return {
          ...r,
          sections: newOrder.map((s, i) => ({ ...s, order: i })),
        };
      });
    },
    [update]
  );

  // Template
  const setTemplate = useCallback(
    (template: TemplateId) => update((r) => ({ ...r, template })),
    [update]
  );

  return {
    resume,
    loading,
    saveStatus,
    updatePersonalInfo,
    updateSummary,
    addExperience,
    updateExperience,
    updateExperienceActivity,
    addExperienceActivity,
    insertExperienceActivity,
    removeExperienceActivity,
    removeExperience,
    moveExperience,
    duplicateExperience,
    addEducation,
    updateEducation,
    removeEducation,
    addCourse,
    updateCourse,
    removeCourse,
    addCertification,
    updateCertification,
    removeCertification,
    addSkill,
    removeSkill,
    addLanguage,
    updateLanguage,
    removeLanguage,
    updateAdditionalInfo,
    updateSocialLinks,
    toggleSection,
    moveSection,
    setTemplate,
  };
}
