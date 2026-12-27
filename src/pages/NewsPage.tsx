import { useMemo, useState } from 'react';
import { Bookmark, Check, ExternalLink, Search, Share2 } from 'lucide-react';
import { BUTWAL_WARDS } from '../data/wards';
import type { Language, NewsArticle, NewsCategory, PageRoute } from '../types/civic';
import type { Phase2Translations } from '../i18n/phase2Translations';
import { civicRepository, filterNews } from '../services/civicRepository';
import { sanitizeExternalUrl } from '../utils/civicLogic';
import { PageHeaderBanner } from '../components/PageHeaderBanner';
import { ModalShell } from '../components/ui/ModalShell';

interface NewsPageProps {
  lang: Language;
  t2: Phase2Translations;
  selectedWard: number | 'all';
  onWardChange: (ward: number | 'all') => void;
  bookmarks: string[];
  onToggleBookmark: (id: string) => void;
  onNavigate: (route: PageRoute) => void;
}

const NEWS_CATS: NewsCategory[] = [
  'latest',
  'municipal',
  'ward',
  'infrastructure',
  'health',
  'education',
  'environment',
  'disaster',
  'awareness',
  'events',
];

export function NewsPage({
  lang,
  t2,
  selectedWard,
  onWardChange,
  bookmarks,
  onToggleBookmark,
  onNavigate,
}: NewsPageProps) {
  const [category, setCategory] = useState<NewsCategory>('latest');
  const [query, setQuery] = useState('');
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const articles = civicRepository.getNews();
  const filtered = useMemo(
    () => filterNews(articles, { category, ward: selectedWard, query, lang }),
    [articles, category, selectedWard, query, lang]
  );

  const featured = filtered.find((a) => a.isFeatured) ?? filtered[0] ?? null;
  const rest = filtered.filter((a) => a.id !== featured?.id);

  const handleShare = async (article: NewsArticle) => {
    const shareText = `${article.title[lang]} — Hamro Butwal`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`${shareText} (${window.location.href})`);
      }
      setCopiedId(article.id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      setCopiedId(article.id);
      window.setTimeout(() => setCopiedId(null), 2200);
    }
  };

  return (
    <div>
      <PageHeaderBanner
        homeLabel={t2.utility.homeBreadcrumb}
        currentLabel={t2.nav.news}
        title={t2.news.title}
        subtitle={t2.news.subtitle}
        onNavigateHome={() => onNavigate('home')}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-lg">
            <Search className="w-4 h-4 text-[#526071] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t2.news.searchPlaceholder}
              className="w-full min-h-[44px] pl-10 pr-4 text-sm bg-white border border-[#CBD5E1] rounded-lg outline-none focus:border-[#0F1E33]"
            />
          </div>
          <select
            aria-label={t2.utility.wardSelectorLabel}
            value={selectedWard === 'all' ? 'all' : String(selectedWard)}
            onChange={(e) => onWardChange(e.target.value === 'all' ? 'all' : Number.parseInt(e.target.value, 10))}
            className="min-h-[44px] px-3 text-sm bg-white border border-[#CBD5E1] rounded-lg outline-none"
          >
            <option value="all">{t2.news.allWards}</option>
            {BUTWAL_WARDS.map((w) => (
              <option key={w.number} value={String(w.number)}>
                {w.label[lang]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t2.news.title}>
          {NEWS_CATS.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(cat)}
                className={`min-h-[38px] px-3 text-xs sm:text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#0F1E33] text-white border-[#0F1E33]'
                    : 'bg-white text-[#334155] border-[#DCE2EA] hover:bg-[#F1F5F9]'
                }`}
              >
                {t2.news.categories[cat]}
              </button>
            );
          })}
        </div>

        {!featured ? (
          <div className="p-10 text-center bg-white border border-dashed border-[#CBD5E1] rounded-xl text-sm text-[#526071]">
            {t2.news.empty}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Featured Article */}
            <article className="bg-white border border-[#DCE2EA] rounded-xl p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-3">
                <span className="font-bold text-[#0F1E33] uppercase tracking-wider">
                  {t2.news.featuredLabel} · {t2.news.categories[featured.category]}
                </span>
                <span className="font-semibold text-[#526071]">
                  {featured.isOfficialMunicipalNotice
                    ? t2.news.officialLabel
                    : featured.isDemonstration
                      ? t2.news.demoLabel
                      : t2.news.independentLabel}
                </span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F1E33] leading-snug">
                {featured.title[lang]}
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-[#334155] leading-relaxed max-w-3xl">
                {featured.summary[lang]}
              </p>
              <p className="mt-3 text-xs text-[#526071]">
                {featured.publisher[lang]} · {featured.displayDate[lang]}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveArticle(featured)}
                  className="min-h-[42px] px-4 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
                >
                  {t2.news.readArticle}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleBookmark(featured.id)}
                  className="min-h-[42px] px-3.5 text-xs font-semibold text-[#0F1E33] bg-[#F1F5F9] hover:bg-[#E2E8F0] rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{bookmarks.includes(featured.id) ? t2.news.bookmarked : t2.news.bookmark}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleShare(featured)}
                  className="min-h-[42px] px-3.5 text-xs font-semibold text-[#334155] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedId === featured.id ? (
                    <Check className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
                  ) : (
                    <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedId === featured.id ? t2.news.copiedShare : t2.news.share}</span>
                </button>
              </div>
            </article>

            {/* Remaining Articles */}
            {rest.length > 0 && (
              <div className="divide-y divide-[#E2E8F0] border border-[#DCE2EA] rounded-xl bg-white overflow-hidden">
                {rest.map((art) => (
                  <article
                    key={art.id}
                    className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-[#F8FAFC]"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-[#526071] flex flex-wrap gap-x-2">
                        <span className="font-semibold text-[#334155]">{t2.news.categories[art.category]}</span>
                        <span>·</span>
                        <span>
                          {art.isOfficialMunicipalNotice
                            ? t2.news.officialLabel
                            : art.isDemonstration
                              ? t2.news.demoLabel
                              : t2.news.independentLabel}
                        </span>
                        <span>·</span>
                        <span>{art.displayDate[lang]}</span>
                      </p>
                      <h3 className="mt-1 text-base font-bold text-[#0F1E33]">{art.title[lang]}</h3>
                      <p className="mt-1 text-sm text-[#526071] leading-relaxed">{art.summary[lang]}</p>
                      <p className="mt-2 text-xs text-[#64748B]">{art.publisher[lang]}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(art.id)}
                        aria-label={bookmarks.includes(art.id) ? t2.news.bookmarked : t2.news.bookmark}
                        className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border cursor-pointer ${
                          bookmarks.includes(art.id)
                            ? 'bg-[#0F1E33] text-white border-[#0F1E33]'
                            : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                        }`}
                      >
                        <Bookmark className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveArticle(art)}
                        className="min-h-[40px] px-3.5 text-xs font-semibold text-[#0F1E33] bg-white border border-[#CBD5E1] hover:bg-[#F1F5F9] rounded-lg whitespace-nowrap cursor-pointer"
                      >
                        {t2.news.readArticle}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <ModalShell
        isOpen={Boolean(activeArticle)}
        onClose={() => setActiveArticle(null)}
        title={activeArticle?.title[lang] ?? ''}
        closeLabel={lang === 'en' ? 'Close' : 'बन्द गर्नुहोस्'}
        maxWidthClass="max-w-2xl"
      >
        {activeArticle && (
          <div className="space-y-4">
            <p className="text-xs text-[#526071]">
              {activeArticle.publisher[lang]} · {activeArticle.displayDate[lang]} ·{' '}
              {activeArticle.isOfficialMunicipalNotice ? t2.news.officialLabel : t2.news.independentLabel}
            </p>
            {activeArticle.isDemonstration && (
              <p className="text-xs text-[#78350F] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-3.5 py-2">
                {t2.news.demoLabel} — {t2.news.independentLabel}
              </p>
            )}
            <div className="space-y-3 text-sm text-[#334155] leading-relaxed">
              {activeArticle.body.map((para, idx) => (
                <p key={idx}>{para[lang]}</p>
              ))}
            </div>
            {activeArticle.externalUrl && sanitizeExternalUrl(activeArticle.externalUrl) && (
              <a
                href={sanitizeExternalUrl(activeArticle.externalUrl)!}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg"
              >
                <span>{t2.news.visitSource}</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
            <div className="pt-4 border-t border-[#EEF2F6]">
              <h3 className="text-xs font-bold text-[#526071] uppercase tracking-wider mb-2">
                {t2.news.relatedHeading}
              </h3>
              <div className="space-y-1.5">
                {articles
                  .filter((a) => a.id !== activeArticle.id)
                  .slice(0, 2)
                  .map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => setActiveArticle(rel)}
                      className="block w-full text-left text-sm font-semibold text-[#0F1E33] hover:underline py-1 cursor-pointer"
                    >
                      {rel.title[lang]}
                    </button>
                  ))}
              </div>
            </div>
          </div>
        )}
      </ModalShell>
    </div>
  );
}
