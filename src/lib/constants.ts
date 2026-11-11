export const BR_STATES = [
  'AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MG', 'MS', 'MT', 'PA', 'PB', 'PE', 'PI', 'PR',
  'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO',
];

export const COMMON_JOB_TITLES = [
  // Jovem Aprendiz / Primeiro Emprego
  'Jovem Aprendiz', 'Jovem Aprendiz Administrativo', 'Jovem Aprendiz Comercial',
  'Jovem Aprendiz em TI', 'Jovem Aprendiz Financeiro', 'Estagiário(a)',
  'Auxiliar de Escritório', 'Auxiliar Administrativo', 'Aprendiz em Recursos Humanos',
  // Administrativo / Comercial
  'Analista de Marketing', 'Analista de RH', 'Analista de Sistemas',
  'Analista Financeiro', 'Analista de Dados', 'Arquiteto',
  'Assistente Administrativo', 'Assistente Comercial', 'Assistente de RH',
  'Atendente', 'Auxiliar de Escritório',
  'Contador', 'Coordenador de Marketing', 'Coordenador de Projetos',
  // Tecnologia
  'Designer Gráfico', 'Designer UX/UI', 'Desenvolvedor Back-end',
  'Desenvolvedor Front-end', 'Desenvolvedor Full Stack', 'Desenvolvedor Mobile',
  'Estagiário de Marketing', 'Estagiário de TI', 'Estagiário Administrativo',
  'Engenheiro Civil', 'Engenheiro de Software', 'Engenheiro Mecânico',
  'Gerente de Projetos', 'Gerente Comercial', 'Gerente de Marketing',
  'Jornalista', 'Médico', 'Nutricionista', 'Pedagogo',
  'Professor', 'Psicólogo', 'Publicitário', 'Recepcionista',
  'Redator', 'Social Media', 'Técnico de TI', 'Técnico em Enfermagem',
  'Vendedor', 'Advogado', 'Administrador', 'Fisioterapeuta',
];

export const COMMON_LANGUAGES = [
  'Inglês', 'Espanhol', 'Francês', 'Alemão', 'Italiano',
  'Mandarim', 'Japonês', 'Coreano', 'Russo', 'Árabe',
  'Holandês', 'Polonês', 'Sueco', 'Português Europeu',
  'Turco', 'Hebraico', 'Grego', 'Finlandês', 'Norueguês',
];

export const SKILL_SUGGESTIONS = [
  'Comunicação', 'Liderança', 'Trabalho em equipe', 'Proatividade',
  'Organização', 'Criatividade', 'Resolução de problemas', 'Adaptabilidade',
  'Excel', 'Word', 'PowerPoint', 'Power BI', 'Canva', 'Photoshop',
  'Illustrator', 'Figma', 'AutoCAD', 'SQL', 'Python', 'JavaScript',
  'React', 'Node.js', 'Java', 'PHP', 'Git', 'Atendimento ao cliente',
  'Vendas', 'Negociação', 'Gestão de projetos', 'Agile/Scrum',
];

export function getYearOptions(from = 1970, to = new Date().getFullYear() + 1): string[] {
  const years: string[] = [];
  for (let y = to; y >= from; y--) years.push(String(y));
  return years;
}
