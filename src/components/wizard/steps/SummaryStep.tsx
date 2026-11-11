import React, { useState } from 'react';
import { Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { FieldHint } from '../../ui/FieldHint';

const TEMPLATES = [
  {
    category: 'Jovem / Primeiro emprego',
    items: [
      {
        label: 'Jovem Aprendiz',
        text: 'Jovem de [X] anos, cursando [curso], em busca da primeira oportunidade no mercado de trabalho como Jovem Aprendiz. Possuo facilidade de aprendizado, responsabilidade e boa comunicação. Organizado(a) e comprometido(a) com pontualidade e resultados.',
      },
      {
        label: 'Primeiro emprego — área administrativa',
        text: 'Estudante do ensino médio, proativo(a) e comunicativo(a), buscando primeira experiência profissional na área administrativa. Tenho conhecimento básico em informática (Word, Excel) e muita disposição para aprender e crescer dentro da empresa.',
      },
      {
        label: 'Estágio — área de comunicação',
        text: 'Estudante de comunicação/marketing buscando estágio para desenvolver habilidades práticas. Tenho facilidade com redes sociais, criação de conteúdo e trabalho em equipe. Criativo(a), organizado(a) e sempre disposto(a) a novos desafios.',
      },
    ],
  },
  {
    category: 'Experiente',
    items: [
      {
        label: 'Profissional experiente',
        text: 'Profissional com X anos de experiência em [área], com histórico comprovado em [resultado]. Habilidade em [competência principal] e forte atuação em [contexto]. Busco contribuir com meu conhecimento em uma empresa que valorize resultados e crescimento contínuo.',
      },
      {
        label: 'Liderança / Gestão',
        text: 'Gestor com X anos de experiência liderando equipes de [tamanho] pessoas na área de [área]. Capacidade comprovada em [resultado concreto]. Forte habilidade em gestão de projetos, comunicação estratégica e tomada de decisão orientada a dados.',
      },
      {
        label: 'Mudança de área',
        text: 'Profissional com X anos de experiência em [área anterior] em transição para [nova área]. Possuo habilidades transferíveis como [habilidade 1] e [habilidade 2], complementadas por formação em [curso/certificação]. Comprometido(a) com desenvolvimento contínuo.',
      },
    ],
  },
];

const MAX = 600;

interface Props {
  value: string;
  onChange: (val: string) => void;
}

export function SummaryStep({ value, onChange }: Props) {
  const [openCategory, setOpenCategory] = useState<string | null>('Jovem / Primeiro emprego');

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-slate-800">Resumo Profissional</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Uma apresentação concisa do seu perfil. Seja direto e destaque seu diferencial.
        </p>
      </div>

      {/* Textarea */}
      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Seu resumo</label>
          <FieldHint
            title="Como escrever um bom resumo"
            tips={[
              'Escreva entre 3 e 5 linhas (100–200 palavras)',
              'Para jovens: mencione que está em busca do primeiro emprego',
              'Cite pontos fortes: comunicação, organização, proatividade',
              'Não precisa ter experiência para ter um bom resumo',
              'Finalize com o tipo de oportunidade que busca',
            ]}
          />
        </div>

        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value.slice(0, MAX))}
          placeholder="Descreva seu perfil: quem você é, seus pontos fortes e o que busca..."
          rows={6}
          className="w-full px-4 py-3 text-sm bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition-all resize-none leading-relaxed"
        />

        <div className="flex items-center justify-between text-xs">
          <span className={value.length > MAX * 0.85 ? 'text-amber-500 font-medium' : 'text-slate-400'}>
            {value.length}/{MAX} caracteres
          </span>
          {value.length > 0 && (
            <span className="text-emerald-600 font-medium">Preenchido</span>
          )}
        </div>
      </div>

      {/* Template accordion */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles size={14} className="text-sky-500" />
          <span className="text-sm font-semibold text-slate-700">Modelos prontos — clique para usar</span>
        </div>

        {TEMPLATES.map((cat) => (
          <div key={cat.category} className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <button
              onClick={() => setOpenCategory(openCategory === cat.category ? null : cat.category)}
              className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-slate-50 transition-colors"
            >
              <span className="text-xs font-bold text-slate-600 uppercase tracking-wide">{cat.category}</span>
              {openCategory === cat.category
                ? <ChevronUp size={14} className="text-slate-400" />
                : <ChevronDown size={14} className="text-slate-400" />}
            </button>

            {openCategory === cat.category && (
              <div className="divide-y divide-slate-100 border-t border-slate-100">
                {cat.items.map((t) => (
                  <div
                    key={t.label}
                    className="px-4 py-3 hover:bg-sky-50 cursor-pointer group transition-colors"
                    onClick={() => onChange(t.text.slice(0, MAX))}
                  >
                    <p className="text-xs font-semibold text-slate-700 group-hover:text-sky-600 transition-colors mb-1">
                      {t.label}
                    </p>
                    <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{t.text}</p>
                    <p className="text-xs text-sky-500 font-medium mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      Clique para usar este modelo →
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Tips */}
      <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 space-y-2">
        <p className="text-xs font-bold text-sky-700 uppercase tracking-wide">Dicas para um bom resumo</p>
        <ul className="space-y-1 text-xs text-sky-700">
          <li>• Para primeiro emprego: foque em atitudes e disponibilidade</li>
          <li>• Mencione o curso que está fazendo (ensino médio, técnico, etc.)</li>
          <li>• Inclua um ponto forte real: "sou organizado(a)", "aprendo rápido"</li>
          <li>• Finalize com o tipo de oportunidade que você quer</li>
        </ul>
      </div>
    </div>
  );
}
