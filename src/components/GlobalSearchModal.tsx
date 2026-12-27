import { useMemo, useState } from 'react';
import { ArrowRight, Plus, Search } from 'lucide-react';
import type { CivicIssue, CivicUpdate, Language, PageRoute } from '../types/civic';
import type { Phase2Translations } from '../i18n/phase2Translations';
import { performGlobalSearch } from '../services/civicRepository';
import { ModalShell } from './ui/ModalShell';

interface GlobalSearchModalProps {
  isOpen: boolean;
  lang: Language;
  t2: Phase2Translations['searchModal'];
  closeLabel: string;
  issues: CivicIssue[];
  updates: CivicUpdate[];
  onClose: () => void;
  onNavigate: (route: PageRoute) => void;
  onSelectUpdate: (update: CivicUpdate) => void;
  onOpenTrack: (id: string) => void;
  onOpenReport: (prefillTitle: string) => void;
}

export function GlobalSearchModal({
  isOpen,
  lang,
  t2,
  closeLabel,
  issues,
  updates,
  onClose,
  onNavigate,
  onSelectUpdate,
  onOpenTrack,
  onOpenReport,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');

  const results = useMemo(
    () => performGlobalSearch(query, lang, issues, updates),
    [query, lang, issues, updates]
  );

  const totalCount =
    results.services.length +
    results.wards.length +
    results.facilities.length +
    results.updates.length +
    results.news.length +
    results.projects.length +
    results.issues.length;

  const go = (fn: () => void) => {
    onClose();
    fn();
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={t2.title}
      closeLabel={closeLabel}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-4">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-[#526071] absolute left-3.5 pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t2.placeholder}
            aria-label={t2.title}
            className="w-full min-h-[48px] pl-10 pr-4 text-sm bg-[#F8FAFC] focus:bg-white border border-[#CBD5E1] focus:border-[#0F1E33] rounded-lg outline-none"
          />
        </div>

        {!query.trim() ? (
          <p className="text-sm text-[#526071] text-center py-6 bg-[#F8FAFC] rounded-lg border border-dashed border-[#CBD5E1]">
            {t2.emptyPrompt}
          </p>
        ) : totalCount === 0 ? (
          <div className="text-center py-6 bg-[#F8FAFC] rounded-lg border border-dashed border-[#CBD5E1] space-y-3">
            <p className="text-sm text-[#526071]">{t2.noResults}</p>
            <button
              type="button"
              onClick={() => go(() => onOpenReport(query.trim()))}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{t2.reportPrompt}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4 max-h-[58vh] overflow-y-auto pr-1">
            {results.services.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-[#526071] uppercase tracking-wider mb-1.5">
                  {t2.groups.services}
                </h3>
                <div className="divide-y divide-[#EEF2F6] border border-[#DCE2EA] rounded-lg overflow-hidden">
                  {results.services.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => go(() => onNavigate('services'))}
                      className="w-full text-left px-3.5 py-2.5 bg-white hover:bg-[#F8FAFC] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="text-sm font-semibold text-[#0F1E33] truncate">{s.title[lang]}</span>
                      <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {results.updates.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-[#526071] uppercase tracking-wider mb-1.5">
                  {t2.groups.updates}
                </h3>
                <div className="divide-y divide-[#EEF2F6] border border-[#DCE2EA] rounded-lg overflow-hidden">
                  {results.updates.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => go(() => onSelectUpdate(u))}
                      className="w-full text-left px-3.5 py-2.5 bg-white hover:bg-[#F8FAFC] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0F1E33] truncate">{u.title[lang]}</p>
                        <p className="text-xs text-[#526071] truncate">{u.sourceLabel[lang]}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {results.issues.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-[#526071] uppercase tracking-wider mb-1.5">
                  {t2.groups.issues}
                </h3>
                <div className="divide-y divide-[#EEF2F6] border border-[#DCE2EA] rounded-lg overflow-hidden">
                  {results.issues.map((i) => (
                    <button
                      key={i.id}
                      type="button"
                      onClick={() => go(() => onOpenTrack(i.id))}
                      className="w-full text-left px-3.5 py-2.5 bg-white hover:bg-[#F8FAFC] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0F1E33] truncate">
                          <span className="font-mono text-xs mr-1.5">{i.id}</span>
                          {i.title[lang]}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {results.wards.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-[#526071] uppercase tracking-wider mb-1.5">
                  {t2.groups.wards}
                </h3>
                <div className="divide-y divide-[#EEF2F6] border border-[#DCE2EA] rounded-lg overflow-hidden">
                  {results.wards.map((w) => (
                    <button
                      key={w.number}
                      type="button"
                      onClick={() => go(() => onNavigate('city'))}
                      className="w-full text-left px-3.5 py-2.5 bg-white hover:bg-[#F8FAFC] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="text-sm font-semibold text-[#0F1E33]">
                        {w.label[lang]} · <span className="font-normal text-[#526071]">{w.areaHint[lang]}</span>
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {results.facilities.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-[#526071] uppercase tracking-wider mb-1.5">
                  {t2.groups.facilities}
                </h3>
                <div className="divide-y divide-[#EEF2F6] border border-[#DCE2EA] rounded-lg overflow-hidden">
                  {results.facilities.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => go(() => onNavigate('explore'))}
                      className="w-full text-left px-3.5 py-2.5 bg-white hover:bg-[#F8FAFC] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="text-sm font-semibold text-[#0F1E33] truncate">{f.name[lang]}</span>
                      <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {results.news.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-[#526071] uppercase tracking-wider mb-1.5">
                  {t2.groups.news}
                </h3>
                <div className="divide-y divide-[#EEF2F6] border border-[#DCE2EA] rounded-lg overflow-hidden">
                  {results.news.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => go(() => onNavigate('news'))}
                      className="w-full text-left px-3.5 py-2.5 bg-white hover:bg-[#F8FAFC] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="text-sm font-semibold text-[#0F1E33] truncate">{n.title[lang]}</span>
                      <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {results.projects.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-[#526071] uppercase tracking-wider mb-1.5">
                  {t2.groups.projects}
                </h3>
                <div className="divide-y divide-[#EEF2F6] border border-[#DCE2EA] rounded-lg overflow-hidden">
                  {results.projects.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => go(() => onNavigate('development'))}
                      className="w-full text-left px-3.5 py-2.5 bg-white hover:bg-[#F8FAFC] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="text-sm font-semibold text-[#0F1E33] truncate">{p.name[lang]}</span>
                      <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </ModalShell>
  );
}
