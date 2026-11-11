export interface PersonalInfo {
  name: string;
  objective: string;
  jobTitle: string;
  phone: string;
  whatsapp: string;
  email: string;
  linkedin: string;
  portfolio: string;
  city: string;
  state: string;
  cep: string;
  address: string;
  age: string;
  maritalStatus: string;
  photo: string | null;
  showPhoto: boolean;
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  city: string;
  state: string;
  startDate: string;
  endDate: string;
  current: boolean;
  activities: string[];
}

export interface Education {
  id: string;
  institution: string;
  course: string;
  city: string;
  startYear: string;
  endYear: string;
  status: 'completed' | 'ongoing' | 'suspended';
}

export interface Course {
  id: string;
  name: string;
  institution: string;
  hours: string;
  year: string;
}

export interface Certification {
  id: string;
  name: string;
  institution: string;
  year: string;
}

export interface Language {
  id: string;
  name: string;
  level: 'basic' | 'intermediate' | 'advanced' | 'fluent' | 'native';
}

export interface SocialLinks {
  linkedin: string;
  github: string;
  behance: string;
  instagram: string;
  portfolio: string;
  website: string;
}

export type SectionId =
  | 'summary'
  | 'experience'
  | 'education'
  | 'courses'
  | 'certifications'
  | 'skills'
  | 'languages'
  | 'additional'
  | 'social';

export interface SectionConfig {
  id: SectionId;
  label: string;
  visible: boolean;
  order: number;
}

export type TemplateId = 'modern' | 'minimal';

export interface Resume {
  id: string;
  shareId: string;
  personalInfo: PersonalInfo;
  summary: string;
  experience: Experience[];
  education: Education[];
  courses: Course[];
  certifications: Certification[];
  skills: string[];
  languages: Language[];
  additionalInfo: string;
  socialLinks: SocialLinks;
  sections: SectionConfig[];
  template: TemplateId;
}

export const DEFAULT_SECTIONS: SectionConfig[] = [
  { id: 'summary', label: 'Resumo Profissional', visible: true, order: 0 },
  { id: 'experience', label: 'Experiência Profissional', visible: true, order: 1 },
  { id: 'education', label: 'Formação Acadêmica', visible: true, order: 2 },
  { id: 'skills', label: 'Habilidades', visible: true, order: 3 },
  { id: 'languages', label: 'Idiomas', visible: true, order: 4 },
  { id: 'courses', label: 'Cursos', visible: false, order: 5 },
  { id: 'certifications', label: 'Certificações', visible: false, order: 6 },
  { id: 'additional', label: 'Informações Adicionais', visible: true, order: 7 },
  { id: 'social', label: 'Redes Sociais', visible: false, order: 8 },
];

export const DEFAULT_RESUME: Omit<Resume, 'id' | 'shareId'> = {
  personalInfo: {
    name: '',
    objective: '',
    jobTitle: '',
    phone: '',
    whatsapp: '',
    email: '',
    linkedin: '',
    portfolio: '',
    city: '',
    state: '',
    cep: '',
    address: '',
    age: '',
    maritalStatus: '',
    photo: null,
    showPhoto: true,
  },
  summary: '',
  experience: [],
  education: [],
  courses: [],
  certifications: [],
  skills: [],
  languages: [],
  additionalInfo: '',
  socialLinks: {
    linkedin: '',
    github: '',
    behance: '',
    instagram: '',
    portfolio: '',
    website: '',
  },
  sections: DEFAULT_SECTIONS,
  template: 'modern',
};

export const LANGUAGE_LEVELS: Record<Language['level'], string> = {
  basic: 'Básico',
  intermediate: 'Intermediário',
  advanced: 'Avançado',
  fluent: 'Fluente',
  native: 'Nativo',
};

export const LANGUAGE_LEVEL_PCT: Record<Language['level'], number> = {
  basic: 20,
  intermediate: 45,
  advanced: 70,
  fluent: 88,
  native: 100,
};

export const EDUCATION_STATUS: Record<Education['status'], string> = {
  completed: 'Concluído',
  ongoing: 'Em andamento',
  suspended: 'Trancado',
};
