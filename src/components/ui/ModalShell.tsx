import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  closeLabel: string;
  maxWidthClass?: string;
  variant?: 'modal' | 'drawer';
  children: ReactNode;
}

export function ModalShell({
  isOpen,
  onClose,
  title,
  subtitle,
  closeLabel,
  maxWidthClass = 'max-w-xl',
  variant = 'modal',
  children,
}: ModalShellProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = `dialog-title-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      dialogRef.current?.focus();
    }, 10);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
      previouslyFocused?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const containerClasses =
    variant === 'drawer'
      ? 'fixed inset-0 z-50 flex justify-end bg-[#0F1E33]/50 backdrop-blur-[2px]'
      : 'fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0F1E33]/55 backdrop-blur-[2px]';

  const panelClasses =
    variant === 'drawer'
      ? `relative w-full ${maxWidthClass} h-full bg-white shadow-2xl flex flex-col outline-none border-l border-[#DCE2EA]`
      : `relative w-full ${maxWidthClass} max-h-[92vh] bg-white rounded-xl shadow-2xl flex flex-col outline-none border border-[#DCE2EA]`;

  return (
    <div
      className={containerClasses}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={panelClasses}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 sm:px-6 border-b border-[#DCE2EA] shrink-0">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg sm:text-xl font-bold text-[#0F1E33] leading-snug">
              {title}
            </h2>
            {subtitle && <p className="mt-1 text-sm text-[#526071] leading-relaxed">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="min-w-[44px] min-h-[44px] -mr-2 -mt-1 flex items-center justify-center rounded-lg text-[#526071] hover:text-[#0F1E33] hover:bg-[#F1F5F9] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-5 sm:px-6 flex-1 pb-safe">{children}</div>
      </div>
    </div>
  );
}
