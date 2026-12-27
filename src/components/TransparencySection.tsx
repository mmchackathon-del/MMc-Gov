import type { Translations } from '../i18n/translations';

interface TransparencySectionProps {
  t: Translations['transparency'];
}

export function TransparencySection({ t }: TransparencySectionProps) {
  const metrics = [
    {
      value: t.metrics.resolvedValue,
      label: t.metrics.resolvedLabel,
      note: t.metrics.resolvedNote,
    },
    {
      value: t.metrics.responseValue,
      label: t.metrics.responseLabel,
      note: t.metrics.responseNote,
    },
    {
      value: t.metrics.wardsValue,
      label: t.metrics.wardsLabel,
      note: t.metrics.wardsNote,
    },
  ];

  return (
    <section
      id="transparency"
      aria-labelledby="transparency-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
    >
      <div className="max-w-2xl">
        <h2
          id="transparency-heading"
          className="text-2xl sm:text-3xl font-bold text-[#0F1E33] tracking-tight"
        >
          {t.sectionTitle}
        </h2>
        <p className="mt-2 text-sm sm:text-base text-[#526071] leading-relaxed">
          {t.sectionSubtitle}
        </p>
      </div>

      {/* Explicit disclaimer for illustrative metrics */}
      <p className="mt-4 text-xs sm:text-sm font-medium text-[#78350F] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-4 py-2.5 inline-block">
        {t.illustrativeNotice}
      </p>

      {/* Three prominent metrics */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 border border-[#DCE2EA] rounded-xl bg-white divide-y md:divide-y-0 md:divide-x divide-[#DCE2EA] overflow-hidden">
        {metrics.map((metric) => (
          <div key={metric.label} className="p-6 sm:p-7">
            <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F1E33] tabular-nums tracking-tight">
              {metric.value}
            </p>
            <p className="mt-2 text-base font-semibold text-[#0F172A]">{metric.label}</p>
            <p className="mt-1 text-xs text-[#526071]">{metric.note}</p>
          </div>
        ))}
      </div>

      {/* Civic lifecycle inspired by transparent grievance tracking */}
      <div className="mt-10 pt-8 border-t border-[#DCE2EA]">
        <h3 className="text-lg sm:text-xl font-bold text-[#0F1E33]">{t.workflowTitle}</h3>
        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-6">
          {t.steps.map((step) => (
            <div key={step.number}>
              <span className="font-mono text-xs font-semibold text-[#526071] tabular-nums">
                {step.number}
              </span>
              <h4 className="mt-1 text-base font-bold text-[#0F1E33]">{step.title}</h4>
              <p className="mt-1.5 text-sm text-[#526071] leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
