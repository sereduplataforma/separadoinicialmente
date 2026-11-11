import { Info, Github, Instagram, Globe, Linkedin } from 'lucide-react';
import { SectionCard } from '../ui/SectionCard';
import { FormTextarea, FormInput } from '../ui/FormInput';
import { SocialLinks } from '../../types/resume';

interface Props {
  additionalInfo: string;
  onChangeInfo: (val: string) => void;
  socialLinks: SocialLinks;
  onChangeSocial: (field: keyof SocialLinks, value: string) => void;
}

export function AdditionalInfoSection({
  additionalInfo,
  onChangeInfo,
  socialLinks,
  onChangeSocial,
}: Props) {
  return (
    <>
      <SectionCard title="Informações Adicionais" icon={<Info size={14} />} accent="bg-slate-500">
        <FormTextarea
          label="Informações adicionais"
          placeholder="Ex: Disponibilidade para viagens, veículo próprio, CLT ou PJ..."
          value={additionalInfo}
          onChange={(e) => onChangeInfo(e.target.value)}
          rows={3}
        />
      </SectionCard>

      <SectionCard title="Redes Sociais" icon={<Globe size={14} />} accent="bg-indigo-500" defaultOpen={false}>
        <div className="space-y-3">
          <FormInput
            label="LinkedIn"
            placeholder="linkedin.com/in/seuperfil"
            value={socialLinks.linkedin}
            onChange={(e) => onChangeSocial('linkedin', e.target.value)}
          />
          <FormInput
            label="GitHub"
            placeholder="github.com/seuusuario"
            value={socialLinks.github}
            onChange={(e) => onChangeSocial('github', e.target.value)}
          />
          <FormInput
            label="Behance"
            placeholder="behance.net/seuperfil"
            value={socialLinks.behance}
            onChange={(e) => onChangeSocial('behance', e.target.value)}
          />
          <FormInput
            label="Instagram profissional"
            placeholder="@seuinstagram"
            value={socialLinks.instagram}
            onChange={(e) => onChangeSocial('instagram', e.target.value)}
          />
          <FormInput
            label="Portfólio"
            placeholder="meuportfolio.com"
            value={socialLinks.portfolio}
            onChange={(e) => onChangeSocial('portfolio', e.target.value)}
          />
          <FormInput
            label="Site"
            placeholder="meusite.com"
            value={socialLinks.website}
            onChange={(e) => onChangeSocial('website', e.target.value)}
          />
        </div>
      </SectionCard>
    </>
  );
}
