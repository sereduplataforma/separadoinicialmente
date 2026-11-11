import React, { useRef } from 'react';
import { User, Camera, X, Eye, EyeOff } from 'lucide-react';
import { SectionCard } from '../ui/SectionCard';
import { FormInput } from '../ui/FormInput';
import { PersonalInfo } from '../../types/resume';

interface Props {
  data: PersonalInfo;
  onChange: (field: keyof PersonalInfo, value: string | boolean | null) => void;
}

export function PersonalInfoSection({ data, onChange }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onChange('photo', ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <SectionCard title="Dados Pessoais" icon={<User size={14} />}>
      <div className="space-y-4">
        {/* Photo */}
        <div className="flex items-start gap-4">
          <div className="relative flex-shrink-0">
            <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-100 border-2 border-slate-200 flex items-center justify-center">
              {data.photo ? (
                <img src={data.photo} alt="Foto" className="w-full h-full object-cover" />
              ) : (
                <User size={28} className="text-slate-300" />
              )}
            </div>
            {data.photo && (
              <button
                onClick={() => onChange('photo', null)}
                className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors"
              >
                <X size={10} />
              </button>
            )}
          </div>
          <div className="flex flex-col gap-2 flex-1">
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
            <button
              onClick={() => fileRef.current?.click()}
              className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-sky-600 bg-sky-50 border border-sky-200 rounded-lg hover:bg-sky-100 transition-colors"
            >
              <Camera size={13} />
              {data.photo ? 'Trocar foto' : 'Adicionar foto'}
            </button>
            <button
              onClick={() => onChange('showPhoto', !data.showPhoto)}
              className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${
                data.showPhoto
                  ? 'text-slate-600 bg-slate-50 border-slate-200 hover:bg-slate-100'
                  : 'text-slate-400 bg-slate-50 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {data.showPhoto ? <Eye size={13} /> : <EyeOff size={13} />}
              {data.showPhoto ? 'Foto visível' : 'Foto oculta'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3">
          <FormInput
            label="Nome completo"
            placeholder="Ex: Maria Fernanda Silva"
            value={data.name}
            onChange={(e) => onChange('name', e.target.value)}
          />
          <FormInput
            label="Cargo desejado"
            placeholder="Ex: Analista de Marketing"
            value={data.jobTitle}
            onChange={(e) => onChange('jobTitle', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <FormInput
            label="Telefone"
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

        <FormInput
          label="E-mail"
          type="email"
          placeholder="seu@email.com"
          value={data.email}
          onChange={(e) => onChange('email', e.target.value)}
        />

        <div className="grid grid-cols-2 gap-3">
          <FormInput
            label="LinkedIn"
            placeholder="linkedin.com/in/..."
            value={data.linkedin}
            onChange={(e) => onChange('linkedin', e.target.value)}
          />
          <FormInput
            label="Portfólio"
            placeholder="seusite.com"
            value={data.portfolio}
            onChange={(e) => onChange('portfolio', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <FormInput
            label="Cidade"
            placeholder="São Paulo"
            value={data.city}
            onChange={(e) => onChange('city', e.target.value)}
          />
          <FormInput
            label="Estado"
            placeholder="SP"
            value={data.state}
            onChange={(e) => onChange('state', e.target.value)}
          />
          <FormInput
            label="CEP"
            placeholder="00000-000"
            value={data.cep}
            onChange={(e) => onChange('cep', e.target.value)}
          />
        </div>
      </div>
    </SectionCard>
  );
}
