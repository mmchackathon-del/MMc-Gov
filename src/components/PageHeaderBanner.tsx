import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';

interface PageHeaderBannerProps {
  homeLabel: string;
  currentLabel: string;
  title: string;
  subtitle: string;
  onNavigateHome: () => void;
  actions?: ReactNode;
}

export function PageHeaderBanner({
  homeLabel,
  currentLabel,
  title,
  subtitle,
  onNavigateHome,
  actions,
}: PageHeaderBannerProps) {
  return (
    <section className="bg-white border-b border-[#DCE2EA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-[#526071] mb-3">
          <button
            type="button"
            onClick={onNavigateHome}
            className="hover:text-[#0F1E33] hover:underline underline-offset-4 cursor-pointer min-h-[28px]"
          >
            {homeLabel}
          </button>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="text-[#0F1E33] font-semibold" aria-current="page">
            {currentLabel}
          </span>
        </nav>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-3xl">
            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0F1E33] tracking-tight leading-tight">
              {title}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#526071] leading-relaxed">{subtitle}</p>
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
        </div>
      </div>
    </section>
  );
}
