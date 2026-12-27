import { useEffect, useRef, useState } from 'react';
import { Bell, MapPin, Phone, Route, Trash2 } from 'lucide-react';
import { BUTWAL_WARDS } from '../data/wards';
import type { CityAlert, CivicUpdate, Language, QuickActionId } from '../types/civic';
import type { Translations } from '../i18n/translations';
import type { Phase2Translations } from '../i18n/phase2Translations';

interface CityStatusStripProps {
  alerts: CityAlert[];
  recentUpdates: CivicUpdate[];
  selectedWard: number | 'all';
  lang: Language;
  t: Translations['statusStrip'];
  t2: Phase2Translations['utility'];
  onWardChange: (ward: number | 'all') => void;
  onAlertClick: (actionId: QuickActionId) => void;
  onSelectUpdate: (update: CivicUpdate) => void;
}

export function CityStatusStrip({
  alerts,
  recentUpdates,
  selectedWard,
  lang,
  t,
  t2,
  onWardChange,
  onAlertClick,
  onSelectUpdate,
}: CityStatusStripProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!notifOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [notifOpen]);

  return (
    <section
      aria-label={t.ariaLabel}
      className="bg-[#0F1E33] text-slate-100 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {alerts.map((alert) => {
            const actionId: QuickActionId =
              alert.type === 'highway'
                ? 'siddhababa'
                : alert.type === 'waste'
                  ? 'waste_drainage'
                  : 'health_emergency';

            const Icon =
              alert.type === 'highway' ? Route : alert.type === 'waste' ? Trash2 : Phone;

            const valueClass =
              alert.tone === 'ok'
                ? 'text-emerald-300'
                : alert.tone === 'urgent'
                  ? 'text-amber-300'
                  : 'text-sky-200';

            return (
              <button
                key={alert.id}
                type="button"
                onClick={() => onAlertClick(actionId)}
                className="inline-flex items-center gap-1.5 text-left hover:underline underline-offset-4 cursor-pointer min-h-[28px]"
              >
                <Icon className="w-3.5 h-3.5 text-slate-300 shrink-0" aria-hidden="true" />
                <span className="font-medium text-white">{alert.title[lang]}:</span>
                <span className={`font-semibold ${valueClass}`}>{alert.statusText[lang]}</span>
              </button>
            );
          })}
        </div>

        {/* Utility row: Ward selector + Notifications popover */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <span className="hidden 2xl:inline text-[11px] text-slate-300">{t.demoTag}</span>

          <div className="inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-300 shrink-0" aria-hidden="true" />
            <label htmlFor="global-ward-select" className="sr-only">
              {t2.wardSelectorLabel}
            </label>
            <select
              id="global-ward-select"
              value={selectedWard === 'all' ? 'all' : String(selectedWard)}
              onChange={(e) => {
                const v = e.target.value;
                onWardChange(v === 'all' ? 'all' : Number.parseInt(v, 10));
              }}
              className="bg-[#192E4D] text-white border border-white/20 rounded px-2 py-1 text-xs font-medium outline-none focus:border-white cursor-pointer min-h-[28px]"
            >
              <option value="all">{t2.allWards}</option>
              {BUTWAL_WARDS.map((w) => (
                <option key={w.number} value={String(w.number)}>
                  {w.label[lang]}
                </option>
              ))}
            </select>
          </div>

          <div className="relative" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-expanded={notifOpen}
              aria-label={t2.notificationsBtn}
              className="inline-flex items-center gap-1.5 bg-[#192E4D] hover:bg-[#233E66] text-white border border-white/20 rounded px-2.5 py-1 text-xs font-semibold cursor-pointer min-h-[28px]"
            >
              <Bell className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t2.notificationsBtn}</span>
            </button>

            {notifOpen && (
              <div
                role="region"
                aria-label={t2.notificationsTitle}
                className="fixed sm:absolute right-3 sm:right-0 left-3 sm:left-auto top-auto mt-2 sm:w-80 bg-white text-[#0F172A] border border-[#CBD5E1] rounded-xl shadow-2xl z-50 overflow-hidden"
              >
                <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#DCE2EA]">
                  <p className="text-sm font-bold text-[#0F1E33]">{t2.notificationsTitle}</p>
                  <p className="text-[11px] text-[#526071] mt-0.5">{t2.notificationsDemoNote}</p>
                </div>
                <div className="divide-y divide-[#EEF2F6] max-h-72 overflow-y-auto">
                  {recentUpdates.slice(0, 4).map((upd) => (
                    <button
                      key={upd.id}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        onSelectUpdate(upd);
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-[#F8FAFC] cursor-pointer"
                    >
                      <p className="text-xs font-bold text-[#0F1E33] leading-snug">
                        {upd.title[lang]}
                      </p>
                      <p className="text-[11px] text-[#526071] mt-1">
                        {upd.sourceLabel[lang]} · {upd.displayDate[lang]}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
