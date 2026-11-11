import React, { useRef } from 'react';
import { Camera, User, X, Eye, EyeOff } from 'lucide-react';
import { FormInput } from '../../ui/FormInput';
import { Combobox } from '../../ui/Combobox';
import { FieldHint } from '../../ui/FieldHint';
import { PersonalInfo } from '../../../types/resume';
import { BR_STATES, COMMON_JOB_TITLES } from '../../../lib/constants';

interface Props {
  data: PersonalInfo;
  onChange: (field: keyof PersonalInfo, value: string | boolean | null) => void;
}

const stateOptions = [
  { value: '', label: 'Estado (UF)' },
  ...BR_STATES.map((s) => ({ value: s, label: s })),
];

const MARITAL_STATUS = [
  'Solteiro(a)',
  'Casado(a)',
  'Divorciado(a)',
  'Viúvo(a)',
  'União estável',
  'Separado(a)',
];

const OBJECTIVE_SUGGESTIONS = [
  { label: 'Jovem Aprendiz — área administrativa', value: 'Busco minha primeira oportunidade como Jovem Aprendiz na área administrativa, onde possa desenvolver habilidades profissionais e contribuir com dedicação e vontade de aprender.' },
  { label: 'Jovem Aprendiz — área comercial', value: 'Jovem em busca de primeira experiência profissional como Jovem Aprendiz na área comercial. Comunicativo(a), proativo(a) e disposto(a) a crescer dentro da empresa.' },
  { label: 'Primeiro emprego — área de TI', value: 'Estudante de tecnologia buscando primeira oportunidade na área de TI. Tenho conhecimento em informática, interesse em programação e muita disposição para aprender.' },
  { label: 'Estágio — área de marketing/comunicação', value: 'Estudante de comunicação ou marketing buscando estágio para colocar em prática conhecimentos adquiridos. Criativo(a), organizado(a) e com habilidade em redes sociais.' },
  { label: 'Auxiliar administrativo — sem experiência', value: 'Busco oportunidade como auxiliar administrativo para iniciar minha trajetória profissional. Sou organizado(a), responsável e aprendo com rapidez.' },
];

export function PersonalStep({ data, onChange }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onChange('photo', ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-black text-slate-800">Dados Pessoais</h2>
        <p className="text-sm text-slate-500 mt-1">Preencha suas informações de apresentação e contato.</p>
      </div>

      {/* Photo */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Foto do perfil</h3>
        <div className="flex items-center gap-4">
          <div className="relative flex-shrink-0">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-slate-50 border-2 border-slate-200 flex items-center justify-center shadow-sm">
              {data.photo ? (
                <img src={data.photo} alt="" className="w-full h-full object-cover" />
              ) : (
                <User size={32} className="text-slate-300" />
              )}
            </div>
            {data.photo && (
              <button
                onClick={() => onChange('photo', null)}
                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors shadow"
              >
                <X size={11} />
              </button>
            )}
          </div>
          <div className="space-y-2 flex-1 min-w-0">
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
            <button
              onClick={() => fileRef.current?.click()}
              className="flex items-center gap-2 px-3 py-2.5 text-sm font-semibold text-sky-600 bg-sky-50 border border-sky-200 rounded-xl hover:bg-sky-100 transition-colors w-full justify-center"
            >
              <Camera size={14} />
              {data.photo ? 'Trocar foto' : 'Adicionar foto'}
            </button>
            <button
              onClick={() => onChange('showPhoto', !data.showPhoto)}
              className="flex items-center gap-2 px-3 py-2.5 text-sm font-semibold text-slate-500 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors w-full justify-center"
            >
              {data.showPhoto ? <Eye size={14} /> : <EyeOff size={14} />}
              {data.showPhoto ? 'Ocultar no currículo' : 'Mostrar no currículo'}
            </button>
          </div>
        </div>
      </div>

      {/* Identity */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Identificação</h3>
        <FormInput
          label="Nome completo *"
          placeholder="Ex: Maria Fernanda Silva"
          value={data.name}
          onChange={(e) => onChange('name', e.target.value)}
        />

        {/* Objetivo profissional com IA */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Objetivo profissional</label>
            <FieldHint
              title="Como preencher Objetivo"
              tips={[
                'Descreva o cargo ou área em que quer trabalhar',
                'Ideal para quem busca o primeiro emprego ou estágio',
                'Seja direto: "Busco oportunidade como..."',
                'Mencione seus pontos fortes brevemente',
              ]}
              suggestions={OBJECTIVE_SUGGESTIONS}
              onApply={(v) => onChange('objective', v)}
            />
          </div>
          <textarea
            value={data.objective ?? ''}
            onChange={(e) => onChange('objective', e.target.value)}
            placeholder="Ex: Busco minha primeira oportunidade como Jovem Aprendiz..."
            rows={3}
            className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition-all resize-none leading-relaxed"
          />
        </div>

        {/* Cargo desejado com IA */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Cargo / Função desejada *</label>
            <FieldHint
              title="Exemplos de cargo"
              tips={[
                'Digite o cargo que deseja ocupar',
                'Para primeiro emprego: "Jovem Aprendiz"',
                'Pode incluir a área: "Jovem Aprendiz Administrativo"',
                'Este campo aparece em destaque no currículo',
              ]}
              suggestions={[
                { label: 'Jovem Aprendiz', value: 'Jovem Aprendiz' },
                { label: 'Jovem Aprendiz Administrativo', value: 'Jovem Aprendiz Administrativo' },
                { label: 'Jovem Aprendiz Comercial', value: 'Jovem Aprendiz Comercial' },
                { label: 'Estagiário(a)', value: 'Estagiário(a)' },
                { label: 'Auxiliar Administrativo', value: 'Auxiliar Administrativo' },
              ]}
              onApply={(v) => onChange('jobTitle', v)}
            />
          </div>
          <Combobox
            value={data.jobTitle}
            onChange={(v) => onChange('jobTitle', v)}
            options={COMMON_JOB_TITLES}
            placeholder="Ex: Jovem Aprendiz"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <FormInput
            label="Idade"
            placeholder="Ex: 17"
            value={data.age ?? ''}
            onChange={(e) => onChange('age', e.target.value)}
          />
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Estado civil</label>
            <select
              value={data.maritalStatus ?? ''}
              onChange={(e) => onChange('maritalStatus', e.target.value)}
              className="w-full px-3 py-2.5 text-sm font-[inherit] bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition-all"
            >
              <option value="">Selecione...</option>
              {MARITAL_STATUS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Contact */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Contato</h3>
          <FieldHint
            title="Dicas de contato"
            tips={[
              'Use um e-mail profissional (nome + sobrenome)',
              'Evite e-mails como "gatinha2009@..."',
              'Inclua DDD no telefone: (94) 99999-9999',
              'WhatsApp facilita o contato do recrutador',
            ]}
          />
        </div>
        <FormInput
          label="E-mail *"
          type="email"
          placeholder="seunome@email.com"
          value={data.email}
          onChange={(e) => onChange('email', e.target.value)}
        />
        <div className="grid grid-cols-2 gap-3">
          <FormInput
            label="Telefone *"
            placeholder="(11) 9xxxx-xxxx"
            value={data.phone}
            onChange={(e) => onChange('phone', e.target.value)}
          />
          <FormInput
            label="WhatsApp"
            placeholder="(11) 9xxxx-xxxx"
            value={data.whatsapp}
            onChange={(e) => onChange('whatsapp', e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <FormInput
            label="LinkedIn"
            placeholder="linkedin.com/in/..."
            value={data.linkedin}
            onChange={(e) => onChange('linkedin', e.target.value)}
          />
          <FormInput
            label="Portfólio"
            placeholder="meusite.com"
            value={data.portfolio}
            onChange={(e) => onChange('portfolio', e.target.value)}
          />
        </div>
      </div>

      {/* Location */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Localização</h3>
          <FieldHint
            title="Como preencher endereço"
            tips={[
              'Coloque rua, número e bairro no campo de endereço',
              'Ex: Rua das Flores, LT 17, Bairro Califórnia',
              'Cidade e estado aparecem separados no currículo',
              'CEP é opcional mas demonstra organização',
            ]}
          />
        </div>
        <FormInput
          label="Endereço completo"
          placeholder="Ex: Rua das Flores, 123 — Bairro Jardim"
          value={data.address ?? ''}
          onChange={(e) => onChange('address', e.target.value)}
        />
        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-1">
            <FormInput
              label="Cidade"
              placeholder="Parauapebas"
              value={data.city}
              onChange={(e) => onChange('city', e.target.value)}
            />
          </div>
          <div className="col-span-1">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-slate-500 uppercase tracking-wide">Estado</label>
              <select
                value={data.state}
                onChange={(e) => onChange('state', e.target.value)}
                className="w-full px-3 py-2.5 text-sm font-[inherit] bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition-all"
              >
                {stateOptions.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="col-span-1">
            <FormInput
              label="CEP"
              placeholder="00000-000"
              value={data.cep}
              onChange={(e) => onChange('cep', e.target.value)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
