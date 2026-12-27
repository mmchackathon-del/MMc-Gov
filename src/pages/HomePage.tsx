import type { CivicIssue, CivicUpdate, Language, PageRoute, QuickActionId } from '../types/civic';
import type { Translations } from '../i18n/translations';
import type { Phase2Translations } from '../i18n/phase2Translations';
import { HeroSection } from '../components/HeroSection';
import { QuickActionsSection } from '../components/QuickActionsSection';
import { RecentCivicUpdatesSection } from '../components/RecentCivicUpdatesSection';
import { TransparencySection } from '../components/TransparencySection';

interface HomePageProps {
  lang: Language;
  t: Translations;
  t2: Phase2Translations;
  issues: CivicIssue[];
  updates: CivicUpdate[];
  selectedWard: number | 'all';
  onOpenReport: (prefillTitle?: string) => void;
  onOpenTrack: (id?: string) => void;
  onOpenServiceDrawer: (id: QuickActionId) => void;
  onViewUpdateDetails: (update: CivicUpdate) => void;
  onNavigate: (route: PageRoute) => void;
}

export function HomePage({
  lang,
  t,
  t2,
  issues,
  updates,
  selectedWard,
  onOpenReport,
  onOpenTrack,
  onOpenServiceDrawer,
  onViewUpdateDetails,
  onNavigate,
}: HomePageProps) {
  return (
    <>
      <HeroSection
        lang={lang}
        t={t}
        issues={issues}
        onOpenReport={onOpenReport}
        onOpenTrack={onOpenTrack}
        onOpenService={onOpenServiceDrawer}
        onSelectIssueOnMap={(issue) => onOpenTrack(issue.id)}
      />

      <QuickActionsSection
        lang={lang}
        t={t.quickActions}
        onActionSelect={onOpenServiceDrawer}
      />

      {/* Phase 2 critical replacement: Recent Civic Updates instead of inline map preview */}
      <RecentCivicUpdatesSection
        updates={updates}
        selectedWard={selectedWard}
        lang={lang}
        t={t}
        t2={t2.recentUpdates}
        onViewDetails={onViewUpdateDetails}
        onViewAll={() => onNavigate('civic-connect')}
      />

      <TransparencySection t={t.transparency} />
    </>
  );
}
