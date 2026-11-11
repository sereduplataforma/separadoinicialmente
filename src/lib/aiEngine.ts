import { Resume } from '../types/resume';

// ─── Types ────────────────────────────────────────────────────────────────────

export type ATSLevel = 'Baixo' | 'Médio' | 'Alto' | 'Excelente';

export interface Suggestion {
  id: string;
  type: 'error' | 'warning' | 'tip' | 'success';
  message: string;
  detail?: string;
  step?: number;
  action?: string;
}

export interface QualityAnalysis {
  score: number;
  grade: string;
  atsLevel: ATSLevel;
  atsScore: number;
  suggestions: Suggestion[];
  strengths: string[];
  breakdown: Record<string, number>;
}

// ─── Score calculation ─────────────────────────────────────────────────────────

export function analyzeResume(resume: Resume): QualityAnalysis {
  const pi = resume.personalInfo;
  const breakdown: Record<string, number> = {};

  // Personal info (25 pts)
  let piScore = 0;
  if (pi.name.trim()) piScore += 5;
  if (pi.jobTitle.trim()) piScore += 5;
  if (pi.email.trim()) piScore += 5;
  if (pi.phone.trim()) piScore += 4;
  if (pi.city || pi.state) piScore += 3;
  if (pi.photo) piScore += 3;
  breakdown['Dados Pessoais'] = piScore;

  // Summary (20 pts)
  let summaryScore = 0;
  if (resume.summary.length > 0) summaryScore += 5;
  if (resume.summary.length >= 120) summaryScore += 7;
  if (resume.summary.length >= 250) summaryScore += 5;
  if (resume.summary.length >= 400) summaryScore += 3;
  breakdown['Resumo'] = summaryScore;

  // Experience (25 pts)
  let expScore = 0;
  if (resume.experience.length >= 1) expScore += 10;
  if (resume.experience.length >= 2) expScore += 5;
  const hasRichActivities = resume.experience.some(e =>
    e.activities.filter(a => a.trim().length > 25).length >= 2,
  );
  if (hasRichActivities) expScore += 10;
  breakdown['Experiência'] = expScore;

  // Education (15 pts)
  let eduScore = 0;
  if (resume.education.length >= 1) eduScore += 8;
  const hasFullEdu = resume.education.some(e => e.institution && e.course);
  if (hasFullEdu) eduScore += 7;
  breakdown['Formação'] = eduScore;

  // Skills (10 pts)
  let skillScore = 0;
  if (resume.skills.length >= 3) skillScore += 3;
  if (resume.skills.length >= 6) skillScore += 4;
  if (resume.skills.length >= 10) skillScore += 3;
  breakdown['Habilidades'] = skillScore;

  // Languages (5 pts)
  const langScore = resume.languages.length >= 1 ? 5 : 0;
  breakdown['Idiomas'] = langScore;

  const score = Math.min(100, Object.values(breakdown).reduce((a, b) => a + b, 0));

  // ATS score - additional checks
  const atsChecks = [
    resume.summary.length >= 100,
    resume.skills.length >= 5,
    resume.experience.length >= 1,
    !!pi.email,
    !!pi.phone,
    !!pi.jobTitle,
    resume.education.length >= 1,
    pi.name.trim().split(' ').length >= 2,
  ];
  const atsScore = Math.round((atsChecks.filter(Boolean).length / atsChecks.length) * 100);

  let atsLevel: ATSLevel;
  if (atsScore >= 85) atsLevel = 'Excelente';
  else if (atsScore >= 65) atsLevel = 'Alto';
  else if (atsScore >= 45) atsLevel = 'Médio';
  else atsLevel = 'Baixo';

  // Generate suggestions
  const suggestions: Suggestion[] = [];
  const strengths: string[] = [];

  if (!pi.name.trim())
    suggestions.push({ id: 'no-name', type: 'error', message: 'Seu nome não foi preenchido', detail: 'O nome completo é essencial.', step: 1 });
  if (!pi.jobTitle)
    suggestions.push({ id: 'no-title', type: 'error', message: 'Informe o cargo desejado', detail: 'O cargo orienta a leitura do recrutador.', step: 1 });
  if (!pi.email)
    suggestions.push({ id: 'no-email', type: 'error', message: 'E-mail de contato ausente', step: 1 });
  if (!pi.phone)
    suggestions.push({ id: 'no-phone', type: 'warning', message: 'Telefone não informado', step: 1 });
  if (!pi.city)
    suggestions.push({ id: 'no-city', type: 'tip', message: 'Adicione cidade e estado para melhorar o ATS', step: 1 });
  if (!pi.photo)
    suggestions.push({ id: 'no-photo', type: 'tip', message: 'Uma foto profissional aumenta a confiança do recrutador', step: 1 });

  if (resume.summary.length === 0)
    suggestions.push({ id: 'no-summary', type: 'error', message: 'Resumo profissional ausente', detail: 'O resumo é o primeiro texto que o recrutador lê.', step: 2 });
  else if (resume.summary.length < 120)
    suggestions.push({ id: 'short-summary', type: 'warning', message: 'Resumo muito curto', detail: 'Ideal: 150–300 caracteres. Use o botão "✨ Melhorar" para expandir.', step: 2, action: 'improve-summary' });

  if (resume.experience.length === 0)
    suggestions.push({ id: 'no-exp', type: 'error', message: 'Nenhuma experiência adicionada', step: 3 });
  else {
    const noActivities = resume.experience.filter(e => e.activities.every(a => a.trim().length < 10));
    if (noActivities.length > 0)
      suggestions.push({ id: 'weak-activities', type: 'warning', message: `${noActivities.length} experiência(s) sem descrição de atividades`, detail: 'Atividades detalhadas aumentam muito a qualidade.', step: 3, action: 'rewrite-exp' });
  }

  if (resume.education.length === 0)
    suggestions.push({ id: 'no-edu', type: 'warning', message: 'Formação acadêmica não informada', step: 4 });

  if (resume.skills.length < 3)
    suggestions.push({ id: 'few-skills', type: 'warning', message: 'Adicione ao menos 3 habilidades', detail: 'Habilidades são palavras-chave para sistemas ATS.', step: 5, action: 'suggest-skills' });
  else if (resume.skills.length < 6)
    suggestions.push({ id: 'more-skills', type: 'tip', message: 'Você tem poucas habilidades listadas', detail: 'Adicione entre 6 e 12 habilidades relevantes.', step: 5 });

  if (resume.languages.length === 0)
    suggestions.push({ id: 'no-lang', type: 'tip', message: 'Nenhum idioma informado', detail: 'Mesmo "Português — Nativo" melhora sua pontuação.', step: 5 });

  // Strengths
  if (pi.name && pi.jobTitle) strengths.push('Identificação profissional completa');
  if (resume.summary.length >= 150) strengths.push('Resumo profissional bem elaborado');
  if (resume.experience.length >= 2) strengths.push(`${resume.experience.length} experiências registradas`);
  if (resume.skills.length >= 6) strengths.push(`${resume.skills.length} habilidades listadas`);
  if (resume.languages.length >= 1) strengths.push('Idiomas informados');
  if (pi.linkedin) strengths.push('LinkedIn informado');
  if (pi.photo) strengths.push('Foto de perfil adicionada');

  const grade =
    score >= 85 ? 'Excelente' :
    score >= 70 ? 'Muito Bom' :
    score >= 55 ? 'Bom' :
    score >= 40 ? 'Regular' : 'Iniciando';

  return { score, grade, atsLevel, atsScore, suggestions, strengths, breakdown };
}

// ─── Activity suggestions by role ─────────────────────────────────────────────

export interface AreaConfig {
  key: string;
  label: string;
  pattern: RegExp;
  activities: string[];
}

export const AREAS_CONFIG: AreaConfig[] = [
  {
    key: 'vendas',
    label: 'Vendas',
    pattern: /vend[ae]|comerci|representant/i,
    activities: [
      'Prospecção ativa de novos clientes via ligações e visitas',
      'Negociação de contratos e propostas comerciais',
      'Acompanhamento do funil de vendas e pipeline',
      'Relacionamento e pós-venda com carteira de clientes',
      'Cumprimento e superação de metas mensais de faturamento',
      'Elaboração de relatórios de desempenho comercial',
      'Identificação de oportunidades de upsell e cross-sell',
    ],
  },
  {
    key: 'admin',
    label: 'Administrativo',
    pattern: /admin|secretar|recepcion|assistente administrativo/i,
    activities: [
      'Organização e controle de documentos e arquivos físicos e digitais',
      'Atendimento presencial, telefônico e por e-mail',
      'Agendamento de reuniões e controle de agenda da diretoria',
      'Lançamento e controle de dados em planilhas Excel',
      'Emissão de notas fiscais e controle de pedidos',
      'Suporte às rotinas de RH, financeiro e compras',
      'Gestão de estoque de materiais de escritório',
    ],
  },
  {
    key: 'tech',
    label: 'Tecnologia',
    pattern: /desenvolv|program|software|front.?end|back.?end|full.?stack/i,
    activities: [
      'Desenvolvimento de funcionalidades com React e TypeScript',
      'Criação e manutenção de APIs REST com Node.js',
      'Revisão de código e participação em code reviews',
      'Identificação e correção de bugs reportados em produção',
      'Escrita de testes unitários e de integração',
      'Colaboração em cerimônias ágeis (daily, sprint, retrospectiva)',
      'Documentação técnica de sistemas e APIs',
    ],
  },
  {
    key: 'design',
    label: 'Design / UX',
    pattern: /design|ui|ux|figma|criativ/i,
    activities: [
      'Criação de interfaces responsivas para web e mobile no Figma',
      'Condução de pesquisas de UX com usuários e stakeholders',
      'Desenvolvimento de wireframes, protótipos e fluxos de navegação',
      'Alinhamento de identidade visual com a equipe de branding',
      'Entrega de assets e especificações para times de desenvolvimento',
      'Revisão e melhoria contínua da experiência do usuário',
      'Criação de peças gráficas para redes sociais e campanhas',
    ],
  },
  {
    key: 'marketing',
    label: 'Marketing',
    pattern: /market|publicidad|social media|mídia|brand/i,
    activities: [
      'Gestão e criação de conteúdo para redes sociais',
      'Planejamento e execução de campanhas no Google Ads e Meta Ads',
      'Análise de métricas e elaboração de relatórios de desempenho',
      'Produção de textos para blog, newsletter e materiais de marketing',
      'Gestão e segmentação de base de contatos no CRM',
      'Monitoramento de concorrentes e tendências do mercado',
      'Suporte na organização de eventos e ações presenciais',
    ],
  },
  {
    key: 'gestao',
    label: 'Gestão',
    pattern: /gest|projeto|pmo|coordenad|gerente/i,
    activities: [
      'Planejamento, acompanhamento e entrega de projetos dentro do prazo',
      'Liderança e motivação de equipes multidisciplinares',
      'Gerenciamento de riscos, cronograma e orçamento',
      'Comunicação com stakeholders e elaboração de status reports',
      'Implementação de metodologias ágeis (Scrum, Kanban)',
      'Identificação de melhorias nos processos internos',
      'Condução de reuniões de alinhamento e retrospectivas',
    ],
  },
  {
    key: 'financeiro',
    label: 'Financeiro',
    pattern: /financ|contab|contador|fiscal|tesourar/i,
    activities: [
      'Controle e conciliação de contas a pagar e receber',
      'Elaboração e análise de demonstrativos financeiros',
      'Lançamento e classificação de despesas no sistema ERP',
      'Apuração de tributos e obrigações acessórias',
      'Acompanhamento do fluxo de caixa diário e mensal',
      'Suporte à auditoria interna e externa',
      'Fechamento contábil mensal e anual',
    ],
  },
  {
    key: 'rh',
    label: 'RH / Pessoas',
    pattern: /rh|recursos human|recrutament|talent|people/i,
    activities: [
      'Condução de processos seletivos do início ao fim',
      'Triagem de currículos e aplicação de testes comportamentais',
      'Onboarding e integração de novos colaboradores',
      'Gestão de indicadores de turnover e clima organizacional',
      'Apoio ao processo de avaliação de desempenho',
      'Controle de benefícios, ponto e férias dos colaboradores',
      'Elaboração de comunicados e políticas internas de RH',
    ],
  },
  {
    key: 'dados',
    label: 'Análise de Dados',
    pattern: /analista de dados|data.?analyst|bi |inteligência de negóci/i,
    activities: [
      'Desenvolvimento de dashboards e relatórios no Power BI',
      'Extração, tratamento e análise de dados com Python e SQL',
      'Identificação de insights e apresentação para stakeholders',
      'Criação e manutenção de pipelines de dados',
      'Modelagem de dados e construção de bases analíticas',
      'Automatização de relatórios com macros e scripts',
      'Validação de qualidade e consistência dos dados',
    ],
  },
  {
    key: 'atendimento',
    label: 'Atendimento',
    pattern: /atendimento|suporte|customer|help.?desk|sac/i,
    activities: [
      'Atendimento a clientes via chat, telefone e e-mail',
      'Registro e resolução de chamados no sistema de suporte',
      'Identificação e encaminhamento de reclamações ao setor responsável',
      'Acompanhamento do SLA e satisfação dos clientes',
      'Elaboração de FAQ e materiais de autoatendimento',
      'Suporte técnico de primeiro nível aos usuários',
      'Feedback de clientes para melhoria contínua dos serviços',
    ],
  },
  {
    key: 'logistica',
    label: 'Logística',
    pattern: /logísti|estoque|almoxarif|supply/i,
    activities: [
      'Controle e conferência de entrada e saída de mercadorias',
      'Organização e inventário periódico do estoque',
      'Emissão de notas fiscais e documentação de transporte',
      'Comunicação com transportadoras e acompanhamento de entregas',
      'Identificação de divergências e resolução de avarias',
      'Atualização do sistema de gestão de estoque (WMS/ERP)',
      'Controle de FIFO e prazo de validade dos produtos',
    ],
  },
  {
    key: 'saude',
    label: 'Saúde',
    pattern: /saúde|enfermagem|técnico de enfermagem|cuidador/i,
    activities: [
      'Aferição de sinais vitais e registro em prontuário eletrônico',
      'Administração de medicamentos conforme prescrição médica',
      'Apoio e cuidado na higiene e conforto dos pacientes',
      'Comunicação com a equipe multiprofissional de saúde',
      'Execução de curativos e procedimentos técnicos',
      'Orientação a pacientes e familiares sobre cuidados domiciliares',
    ],
  },
  {
    key: 'educacao',
    label: 'Educação',
    pattern: /professor|docente|educador|instrutor|tutor/i,
    activities: [
      'Planejamento e execução de aulas conforme plano pedagógico',
      'Elaboração de avaliações, provas e feedbacks individualizados',
      'Acompanhamento do desenvolvimento e aprendizado dos alunos',
      'Uso de metodologias ativas (sala invertida, gamificação)',
      'Comunicação com pais e responsáveis sobre o progresso dos alunos',
      'Preparação de materiais didáticos e recursos visuais',
    ],
  },
  {
    key: 'aprendiz',
    label: 'Jovem Aprendiz',
    pattern: /estagiário|trainee|aprendiz|jovem aprendiz/i,
    activities: [
      'Apoio nas rotinas administrativas e operacionais do setor',
      'Organização e controle de documentos e processos internos',
      'Atendimento a clientes internos e externos',
      'Participação em reuniões e treinamentos da equipe',
      'Elaboração de planilhas e relatórios de acompanhamento',
      'Suporte a projetos e demandas da liderança imediata',
    ],
  },
];

const GENERIC_ACTIVITIES = [
  'Execução das atividades atribuídas dentro do prazo estabelecido',
  'Colaboração com a equipe para atingimento das metas do setor',
  'Atendimento a clientes e parceiros com qualidade e cordialidade',
  'Organização e controle de documentos e informações do setor',
  'Participação em treinamentos e capacitações da empresa',
  'Sugestão e implementação de melhorias nos processos internos',
];

export function detectArea(role: string): AreaConfig | undefined {
  return AREAS_CONFIG.find((a) => a.pattern.test(role));
}

export function suggestActivitiesForArea(areaKey: string, currentActivities: string[]): string[] {
  const area = AREAS_CONFIG.find((a) => a.key === areaKey);
  const list = area ? area.activities : GENERIC_ACTIVITIES;
  const filled = currentActivities.map((a) => a.trim().toLowerCase()).filter(Boolean);
  return list.filter((a) => !filled.includes(a.toLowerCase()));
}

export function suggestActivitiesForRole(role: string, currentActivities: string[]): string[] {
  const area = detectArea(role);
  return suggestActivitiesForArea(area?.key ?? '', currentActivities);
}

// ─── Job-title skill suggestions ──────────────────────────────────────────────

const SKILL_MAP: [RegExp, string[]][] = [
  [/market|publicidad|social media|mídia|brand/i, ['Google Analytics', 'SEO', 'Facebook Ads', 'Instagram Ads', 'Copywriting', 'Email Marketing', 'CRM', 'Gestão de Redes Sociais', 'Google Ads', 'Inbound Marketing']],
  [/desenvolv|program|software|front|back|full.?stack|engenheiro de software/i, ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Git', 'SQL', 'Docker', 'APIs REST', 'Python', 'CI/CD']],
  [/design|ui|ux|figma|criativ/i, ['Figma', 'Adobe Photoshop', 'Illustrator', 'Canva', 'UX Research', 'Prototipação', 'Design Responsivo', 'Branding']],
  [/admin|secretar|recepcion|assistente|auxiliar/i, ['Excel Avançado', 'Word', 'PowerPoint', 'Rotinas Administrativas', 'Atendimento ao Cliente', 'Organização', 'ERP', 'CRM']],
  [/gest|projeto|pmo|coordenad|gerente/i, ['Gestão de Projetos', 'Agile/Scrum', 'Kanban', 'MS Project', 'Jira', 'Power BI', 'Liderança', 'Negociação']],
  [/financ|contab|contador|fiscal/i, ['Excel Avançado', 'ERP SAP', 'Power BI', 'Contabilidade', 'Conciliação', 'Análise Financeira', 'TOTVS', 'Fluxo de Caixa']],
  [/vendas|comerci|representant/i, ['Prospecção de Clientes', 'Negociação', 'CRM', 'Salesforce', 'Metas e Resultados', 'Inside Sales', 'Pipeline de Vendas']],
  [/rh|recursos human|recrutament|talent|people/i, ['Recrutamento e Seleção', 'ATS', 'Entrevistas Comportamentais', 'Onboarding', 'BambooHR', 'CLT e Legislação Trabalhista']],
  [/analista de dados|data|bi|inteligência/i, ['Python', 'SQL', 'Power BI', 'Excel Avançado', 'Tableau', 'Machine Learning', 'Estatística', 'Google Data Studio']],
];

export function suggestSkillsForTitle(jobTitle: string, currentSkills: string[]): string[] {
  for (const [pattern, skills] of SKILL_MAP) {
    if (pattern.test(jobTitle)) {
      return skills.filter((s) => !currentSkills.includes(s));
    }
  }
  // Generic skills
  return ['Comunicação', 'Trabalho em equipe', 'Proatividade', 'Organização', 'Resolução de problemas', 'Adaptabilidade']
    .filter((s) => !currentSkills.includes(s));
}

// ─── Summary improvement ──────────────────────────────────────────────────────

export function improveSummary(resume: Resume): string {
  const pi = resume.personalInfo;
  const name = pi.name.trim().split(' ')[0] || 'Profissional';
  const title = pi.jobTitle || 'profissional da área';
  const expCount = resume.experience.length;
  const years = expCount > 0 ? `${expCount + 2} anos` : 'ampla';
  const company = resume.experience[0]?.company || '';
  const skills = resume.skills.slice(0, 3).join(', ') || 'diversas competências técnicas';
  const edu = resume.education[0]?.course || '';

  const current = resume.summary.trim();

  if (current.length >= 200) {
    // Just enhance the existing text minimally
    return current
      .replace(/\btenho\b/gi, 'possuo')
      .replace(/\bfiz\b/gi, 'realizei')
      .replace(/\btrabalho com\b/gi, 'atuo com')
      .replace(/\bsou bom em\b/gi, 'tenho habilidade em')
      .replace(/\bgosto de\b/gi, 'tenho interesse em');
  }

  // Generate a professional summary
  const expPhrase = expCount >= 2
    ? `${years} de experiência como ${title}, com atuação em empresas como ${company}`
    : `formação e experiência prática como ${title}`;

  const eduPhrase = edu ? `Formado(a) em ${edu}.` : '';

  return `${expPhrase.charAt(0).toUpperCase()}${expPhrase.slice(1)}. Tenho expertise em ${skills}. ${eduPhrase} Busco uma oportunidade para aplicar meu conhecimento e contribuir com resultados expressivos em um time dinâmico e inovador.`.trim();
}

// ─── Experience activity rewrite ───────────────────────────────────────────────

const ACTION_VERBS = [
  'Desenvolvi', 'Gerenciei', 'Implementei', 'Coordenei', 'Liderou', 'Otimizei',
  'Elaborei', 'Conduzi', 'Estruturei', 'Planejei', 'Entreguei', 'Aumentei',
  'Reduzi', 'Automatizei', 'Treinei', 'Negociei', 'Alcancei', 'Superei',
];

export function rewriteActivity(text: string): string {
  if (!text.trim()) return text;
  const t = text.trim();
  // Already starts with a strong verb
  if (ACTION_VERBS.some((v) => t.startsWith(v))) return t;
  // Remove weak starters
  const cleaned = t
    .replace(/^(Eu |Fui responsável por |Era minha responsabilidade |Minha função era )/i, '')
    .replace(/^(Trabalhei |Auxiliei |Ajudei |Participei )/i, (m) => {
      const map: Record<string, string> = {
        'Trabalhei ': 'Atuei ',
        'Auxiliei ': 'Apoiei ',
        'Ajudei ': 'Colaborei ',
        'Participei ': 'Contribuí ',
      };
      return map[m] ?? m;
    });
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export function rewriteExperienceActivities(resume: Resume): { id: string; activities: string[] }[] {
  return resume.experience.map((exp) => ({
    id: exp.id,
    activities: exp.activities.map(rewriteActivity),
  }));
}

// ─── Cover letter generator ───────────────────────────────────────────────────

export function generateCoverLetter(resume: Resume, jobDescription?: string): string {
  const pi = resume.personalInfo;
  const name = pi.name || 'Candidato';
  const title = pi.jobTitle || 'a vaga anunciada';
  const city = pi.city ? `${pi.city}, ` : '';
  const today = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  const exp = resume.experience[0];
  const expLine = exp
    ? `Durante minha passagem pela ${exp.company}, atuei como ${exp.role}, onde ${exp.activities[0]?.toLowerCase() || 'desenvolvi importantes competências'}.`
    : 'Ao longo da minha trajetória, desenvolvi habilidades relevantes para a função.';
  const skills = resume.skills.slice(0, 4).join(', ');
  const skillsLine = skills ? `Minhas principais competências incluem ${skills}.` : '';

  let jobLine = '';
  if (jobDescription && jobDescription.trim().length > 10) {
    jobLine = `\n\nFicou evidente na descrição da vaga que a empresa valoriza ${jobDescription.slice(0, 80).toLowerCase()}... Acredito que meu perfil atende exatamente a esse requisito.\n`;
  }

  return `${city}${today}

Prezado(a) recrutador(a),

Escrevo para expressar meu interesse na posição de ${title}. Tenho acompanhado o trabalho da empresa e me identifico muito com seus valores e cultura.${jobLine}

${expLine} ${skillsLine}

Sou uma pessoa comprometida, proativa e que busca constantemente me desenvolver. Acredito que poderia contribuir de forma significativa com a equipe e ajudar a empresa a atingir seus objetivos.

Agradeço a oportunidade de me apresentar e estou disponível para uma entrevista no momento que for mais conveniente para você.

Atenciosamente,

${name}
${pi.email ? `E-mail: ${pi.email}` : ''}${pi.phone ? `\nTelefone: ${pi.phone}` : ''}${pi.linkedin ? `\nLinkedIn: ${pi.linkedin}` : ''}`;
}

// ─── Recruiter message generator ───────────────────────────────────────────────

export function generateWhatsAppMessage(resume: Resume, jobDescription?: string): string {
  const pi = resume.personalInfo;
  const firstName = pi.name.trim().split(' ')[0] || 'Olá';
  const title = pi.jobTitle || 'a vaga';
  const vaga = jobDescription?.trim() ? `a vaga de ${jobDescription.trim().slice(0, 60)}` : `a oportunidade de ${title}`;

  return `Olá! Tudo bem?

Me chamo ${firstName} e me deparei com ${vaga}. Tenho experiência na área e acredito que meu perfil pode agregar valor à sua equipe.

Segue meu currículo em anexo. Fico à disposição para conversarmos melhor sobre a oportunidade!

Atenciosamente,
${pi.name}
${pi.phone ? pi.phone : ''}`.trim();
}

export function generateEmailMessage(resume: Resume, jobDescription?: string): string {
  const pi = resume.personalInfo;
  const title = pi.jobTitle || 'a vaga';
  const vaga = jobDescription?.trim() ? jobDescription.trim().slice(0, 60) : title;

  return `Assunto: Candidatura – ${vaga}

Prezado(a) recrutador(a),

Envio em anexo meu currículo para a posição de ${vaga}.

Tenho ${resume.experience.length > 0 ? `experiência como ${resume.experience[0].role || title}` : `formação e interesse na área de ${title}`} e acredito que meu perfil está alinhado com os requisitos da vaga.

Estou disponível para uma conversa e aguardo seu retorno com satisfação.

Atenciosamente,
${pi.name || 'Candidato(a)'}
${pi.email ? `E-mail: ${pi.email}` : ''}
${pi.phone ? `Telefone: ${pi.phone}` : ''}`.trim();
}

// ─── Job keyword extractor ────────────────────────────────────────────────────

export function extractKeywords(jobDescription: string, currentSkills: string[]): string[] {
  const common = [
    'proativo', 'comunicação', 'liderança', 'trabalho em equipe', 'organização',
    'excel', 'word', 'powerpoint', 'power bi', 'sql', 'python', 'javascript',
    'react', 'scrum', 'agile', 'git', 'jira', 'figma', 'canva', 'photoshop',
    'sap', 'totvs', 'salesforce', 'crm', 'erp', 'google analytics', 'seo',
    'inglês', 'espanhol', 'francês', 'alemão', 'italiano',
  ];

  const text = jobDescription.toLowerCase();
  return common
    .filter((k) => text.includes(k.toLowerCase()))
    .map((k) => k.charAt(0).toUpperCase() + k.slice(1))
    .filter((k) => !currentSkills.map((s) => s.toLowerCase()).includes(k.toLowerCase()))
    .slice(0, 12);
}

// ─── Pre-PDF review ───────────────────────────────────────────────────────────

export interface PDFReview {
  score: number;
  grade: string;
  errors: string[];
  warnings: string[];
  tips: string[];
}

export function reviewBeforePDF(resume: Resume): PDFReview {
  const analysis = analyzeResume(resume);
  const errors = analysis.suggestions.filter((s) => s.type === 'error').map((s) => s.message);
  const warnings = analysis.suggestions.filter((s) => s.type === 'warning').map((s) => s.message);
  const tips = analysis.suggestions.filter((s) => s.type === 'tip').map((s) => s.message);

  return {
    score: analysis.score,
    grade: analysis.grade,
    errors,
    warnings,
    tips,
  };
}
