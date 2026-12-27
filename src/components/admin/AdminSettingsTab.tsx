import { CheckCircle2, Info, ShieldCheck } from 'lucide-react';
import type { Phase4Translations } from '../../i18n/phase4Translations';

interface AdminSettingsTabProps {
  t4: Phase4Translations;
}

export function AdminSettingsTab({ t4 }: AdminSettingsTabProps) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-[#0F1E33]">{t4.admin.settings.heading}</h2>
        <p className="text-sm text-[#526071]">{t4.admin.settings.subtitle}</p>
      </div>

      <section className="bg-white border border-[#DCE2EA] rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#0F1E33]" aria-hidden="true" />
          <h3 className="text-base font-bold text-[#0F1E33]">
            {t4.admin.settings.workflowCardTitle}
          </h3>
        </div>
        <ul className="space-y-2 text-sm text-[#334155]">
          {t4.admin.settings.workflowRules.map((rule) => (
            <li key={rule} className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{rule}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-white border border-[#DCE2EA] rounded-xl p-5 space-y-2">
        <h3 className="text-base font-bold text-[#0F1E33]">
          {t4.admin.settings.provisioningCardTitle}
        </h3>
        <p className="text-sm text-[#526071] leading-relaxed">
          {t4.admin.settings.provisioningBody}
        </p>
      </section>

      <section className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-5 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-[#78350F]">
            {t4.admin.settings.disclaimerCardTitle}
          </h3>
          <p className="text-xs text-[#78350F] leading-relaxed">
            {t4.admin.settings.disclaimerBody}
          </p>
        </div>
      </section>
    </div>
  );
}
