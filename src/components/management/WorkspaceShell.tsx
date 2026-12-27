import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

export interface WorkspaceNavItem<T extends string> {
  id: T;
  label: string;
  Icon: LucideIcon;
  badge?: number;
}

interface WorkspaceShellProps<T extends string> {
  title: string;
  subtitle: string;
  items: WorkspaceNavItem<T>[];
  activeId: T;
  onSelect: (id: T) => void;
  headerActions?: ReactNode;
  children: ReactNode;
}

export function WorkspaceShell<T extends string>({
  title,
  subtitle,
  items,
  activeId,
  onSelect,
  headerActions,
  children,
}: WorkspaceShellProps<T>) {
  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#DCE2EA]">
        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F1E33] tracking-tight">
            {title}
          </h1>
          <p className="mt-1 text-sm text-[#526071] leading-relaxed">{subtitle}</p>
        </div>
        {headerActions && <div className="flex flex-wrap items-center gap-2 shrink-0">{headerActions}</div>}
      </div>

      {/* Mobile / Tablet horizontal nav */}
      <nav
        aria-label={title}
        className="lg:hidden mt-4 -mx-3 px-3 flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-[#E2E8F0]"
      >
        {items.map(({ id, label, Icon, badge }) => {
          const active = id === activeId;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              aria-current={active ? 'page' : undefined}
              className={`min-h-[44px] px-3.5 rounded-lg inline-flex items-center gap-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
                active
                  ? 'bg-[#0F1E33] text-white border-[#0F1E33]'
                  : 'bg-white text-[#334155] border-[#DCE2EA] hover:bg-[#F8FAFC]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
              {typeof badge === 'number' && badge > 0 && (
                <span
                  className={`px-1.5 py-0.5 text-[10px] font-bold rounded tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="mt-6 flex flex-col lg:flex-row gap-6 items-start">
        {/* Desktop sidebar nav */}
        <aside className="hidden lg:block w-60 shrink-0 sticky top-20">
          <nav
            aria-label={title}
            className="bg-white border border-[#DCE2EA] rounded-xl p-2 space-y-1 shadow-xs"
          >
            {items.map(({ id, label, Icon, badge }) => {
              const active = id === activeId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelect(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full min-h-[44px] px-3 rounded-lg flex items-center justify-between gap-2 text-sm font-semibold cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#0F1E33] text-white'
                      : 'text-[#334155] hover:bg-[#F1F5F9] hover:text-[#0F1E33]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{label}</span>
                  </span>
                  {typeof badge === 'number' && badge > 0 && (
                    <span
                      className={`px-1.5 py-0.5 text-[11px] font-bold rounded tabular-nums ${
                        active ? 'bg-white/20 text-white' : 'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="flex-1 min-w-0 w-full">{children}</div>
      </div>
    </div>
  );
}
