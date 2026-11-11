import {
  ArrowRight, Brain, FileDown, Link2,
} from 'lucide-react';

interface Props {
  onEnter: () => void;
}

export function AuthPage({ onEnter }: Props) {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>

      {/* ── CENTERED WRAPPER ──────────────────────────────────────────────── */}
      <div className="w-full max-w-[1040px] mx-auto flex min-h-screen lg:min-h-0 lg:rounded-2xl lg:shadow-xl lg:overflow-hidden lg:border lg:border-slate-100">

      {/* ── LEFT: branding panel ────────────────────────────────────────── */}
      <div className="hidden lg:flex lg:w-[52%] flex-col px-10 xl:px-12 py-10 bg-white border-r border-slate-100">

        {/* Logo */}
        <div className="mb-7">
          <img
            src="/images/Captura_de_tela_3-7-2026_01555_.jpeg"
            alt="Ser Adolescente Educação"
            className="h-[72px] object-contain object-left"
          />
        </div>

        {/* Headline */}
        <div className="space-y-4 max-w-[420px]">
          <h1 className="text-[44px] xl:text-[48px] font-black text-slate-900 leading-[1.07] tracking-tight">
            Seu currículo<br />
            profissional,<br />
            pronto e digital<br />
            <span className="text-sky-500">em alguns<br />minutos.</span>
          </h1>

          <p className="text-slate-400 text-[14px] font-medium leading-relaxed" style={{ fontFamily: "'Georgia', serif", fontStyle: 'italic' }}>
            Crie seu documento e acompanhe as alterações em tempo real.
          </p>
        </div>

        {/* Features */}
        <div className="mt-auto pt-2 space-y-3 max-w-[400px]">
          {[
            { icon: Brain,    bg: '#eff6ff', fg: '#3b82f6', title: 'IA para preencher e otimizar',   desc: 'Sugestões inteligentes em segundos' },
            { icon: FileDown, bg: '#f0fdf4', fg: '#22c55e', title: 'PDF profissional com 1 clique',  desc: 'Compatível com sistemas ATS de RH' },
            { icon: Link2,    bg: '#fff7ed', fg: '#f97316', title: 'Link público compartilhável',     desc: 'Envie seu currículo para qualquer pessoa' },
          ].map(({ icon: Icon, bg, fg, title, desc }) => (
            <div key={title} className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: bg }}>
                <Icon size={18} style={{ color: fg }} />
              </div>
              <div>
                <p className="text-slate-800 text-[13px] font-semibold leading-tight">{title}</p>
                <p className="text-slate-400 text-[11px] mt-0.5 font-normal">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-8 text-slate-300 text-[11px] font-normal">
          &copy; {new Date().getFullYear()} Seradolescente Educação. Todos os direitos reservados.
        </p>
      </div>

      {/* ── RIGHT: enter button ─────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 py-12 bg-white">

        {/* Mobile logo */}
        <div className="lg:hidden mb-10">
          <img
            src="/images/Captura_de_tela_3-7-2026_01555_.jpeg"
            alt="Ser Adolescente Educação"
            className="h-12 object-contain"
          />
        </div>

        <div className="w-full max-w-[320px]">

          {/* Header */}
          <div className="mb-8">
            <h2 className="text-[22px] font-black text-slate-900 leading-snug tracking-tight">
              Seja bem-vindo(a) à<br />nossa plataforma.
            </h2>
            <p className="text-slate-400 text-[13px] font-medium mt-2 leading-relaxed">
              Clique no botão abaixo para acessar a plataforma e começar a criar seu currículo profissional.
            </p>
          </div>

          {/* Enter button */}
          <button
            onClick={onEnter}
            className="w-full flex items-center justify-center gap-2 py-3.5 bg-sky-500 hover:bg-sky-600 active:bg-sky-700 text-white font-bold rounded-xl transition-all text-sm shadow-lg shadow-sky-100"
          >
            <ArrowRight size={15} />
            Entrar na plataforma
          </button>

          <div className="mt-8 space-y-3">
            {/* Mobile-only feature list (mirrors left panel) */}
            <div className="lg:hidden space-y-3">
              {[
                { icon: Brain,    bg: '#eff6ff', fg: '#3b82f6', title: 'IA para preencher e otimizar',   desc: 'Sugestões inteligentes em segundos' },
                { icon: FileDown, bg: '#f0fdf4', fg: '#22c55e', title: 'PDF profissional com 1 clique',  desc: 'Compatível com sistemas ATS de RH' },
                { icon: Link2,    bg: '#fff7ed', fg: '#f97316', title: 'Link público compartilhável',     desc: 'Envie seu currículo para qualquer pessoa' },
              ].map(({ icon: Icon, bg, fg, title, desc }) => (
                <div key={title} className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: bg }}>
                    <Icon size={18} style={{ color: fg }} />
                  </div>
                  <div>
                    <p className="text-slate-800 text-[13px] font-semibold leading-tight">{title}</p>
                    <p className="text-slate-400 text-[11px] mt-0.5 font-normal">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      </div>{/* end centered wrapper */}
    </div>
  );
}
