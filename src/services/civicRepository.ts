import {
  BUDGET_TRANSPARENCY_RECORDS,
  EXPLORE_MAP_LOCATIONS,
  INITIAL_CIVIC_UPDATES,
  MUNICIPAL_DEPARTMENTS,
  NEWS_ARTICLES,
  PUBLIC_FACILITIES,
  PUBLIC_SERVICES,
  VERIFIED_CITY_FACTS,
  DEVELOPMENT_PROJECTS,
} from '../data/phase2Data';
import { BUTWAL_WARDS } from '../data/wards';
import type {
  CivicIssue,
  CivicUpdate,
  DevelopmentProject,
  Language,
  NewsArticle,
  NewsCategory,
  ProjectCategory,
  ProjectStatus,
  PublicFacility,
  ServiceCategory,
  ServiceItem,
  Ward,
} from '../types/civic';

/**
 * Repository abstraction layer for Phase 2.
 * Returns structured local/demo data now so Phase 3 can swap these functions
 * to Supabase queries without rewriting page components.
 */
export const civicRepository = {
  getCityFacts: () => VERIFIED_CITY_FACTS,
  getWards: (): Ward[] => BUTWAL_WARDS,
  getDepartments: () => MUNICIPAL_DEPARTMENTS,
  getServices: (): ServiceItem[] => PUBLIC_SERVICES,
  getFacilities: (): PublicFacility[] => PUBLIC_FACILITIES,
  getUpdates: (): CivicUpdate[] => INITIAL_CIVIC_UPDATES,
  getNews: (): NewsArticle[] => NEWS_ARTICLES,
  getProjects: (): DevelopmentProject[] => DEVELOPMENT_PROJECTS,
  getBudgetRecords: () => BUDGET_TRANSPARENCY_RECORDS,
  getMapLocations: () => EXPLORE_MAP_LOCATIONS,
};

export function filterServices(
  services: ServiceItem[],
  category: ServiceCategory | 'all',
  query: string,
  lang: Language
): ServiceItem[] {
  const q = query.trim().toLowerCase();
  return services.filter((item) => {
    if (category !== 'all' && item.category !== category) return false;
    if (!q) return true;
    return (
      item.title[lang].toLowerCase().includes(q) ||
      item.title.en.toLowerCase().includes(q) ||
      item.description[lang].toLowerCase().includes(q) ||
      item.departmentName[lang].toLowerCase().includes(q)
    );
  });
}

export function filterUpdates(
  updates: CivicUpdate[],
  options: {
    ward: number | 'all';
    category: CivicUpdate['category'] | 'all';
    status: CivicUpdate['status'] | 'all';
    query?: string;
    lang: Language;
  }
): CivicUpdate[] {
  const q = (options.query ?? '').trim().toLowerCase();
  return updates.filter((u) => {
    if (options.ward !== 'all' && u.ward !== options.ward) return false;
    if (options.category !== 'all' && u.category !== options.category) return false;
    if (options.status !== 'all' && u.status !== options.status) return false;
    if (!q) return true;
    return (
      u.title[options.lang].toLowerCase().includes(q) ||
      u.title.en.toLowerCase().includes(q) ||
      u.shortDescription[options.lang].toLowerCase().includes(q) ||
      (u.location?.[options.lang].toLowerCase().includes(q) ?? false) ||
      u.sourceLabel[options.lang].toLowerCase().includes(q)
    );
  });
}

export function filterNews(
  articles: NewsArticle[],
  options: {
    category: NewsCategory;
    ward: number | 'all';
    query: string;
    lang: Language;
  }
): NewsArticle[] {
  const q = options.query.trim().toLowerCase();
  return articles.filter((art) => {
    if (options.category !== 'latest' && art.category !== options.category) return false;
    if (options.ward !== 'all' && art.ward !== options.ward) return false;
    if (!q) return true;
    return (
      art.title[options.lang].toLowerCase().includes(q) ||
      art.title.en.toLowerCase().includes(q) ||
      art.summary[options.lang].toLowerCase().includes(q) ||
      art.publisher[options.lang].toLowerCase().includes(q)
    );
  });
}

export function filterProjects(
  projects: DevelopmentProject[],
  options: {
    category: ProjectCategory | 'all';
    status: ProjectStatus | 'all';
    ward: number | 'all';
    query?: string;
    lang: Language;
  }
): DevelopmentProject[] {
  const q = (options.query ?? '').trim().toLowerCase();
  return projects.filter((p) => {
    if (options.category !== 'all' && p.category !== options.category) return false;
    if (options.status !== 'all' && p.status !== options.status) return false;
    if (options.ward !== 'all' && p.ward !== options.ward) return false;
    if (!q) return true;
    return (
      p.name[options.lang].toLowerCase().includes(q) ||
      p.name.en.toLowerCase().includes(q) ||
      p.location[options.lang].toLowerCase().includes(q)
    );
  });
}

export interface GlobalSearchResults {
  services: ServiceItem[];
  wards: Ward[];
  facilities: PublicFacility[];
  updates: CivicUpdate[];
  news: NewsArticle[];
  projects: DevelopmentProject[];
  issues: CivicIssue[];
}

export function performGlobalSearch(
  rawQuery: string,
  lang: Language,
  issues: CivicIssue[],
  updates: CivicUpdate[]
): GlobalSearchResults {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    return {
      services: [],
      wards: [],
      facilities: [],
      updates: [],
      news: [],
      projects: [],
      issues: [],
    };
  }

  return {
    services: PUBLIC_SERVICES.filter(
      (s) =>
        s.title[lang].toLowerCase().includes(q) ||
        s.title.en.toLowerCase().includes(q) ||
        s.description[lang].toLowerCase().includes(q)
    ).slice(0, 4),
    wards: BUTWAL_WARDS.filter(
      (w) =>
        `ward ${w.number}`.includes(q) ||
        w.label[lang].toLowerCase().includes(q) ||
        w.areaHint[lang].toLowerCase().includes(q) ||
        w.areaHint.en.toLowerCase().includes(q)
    ).slice(0, 4),
    facilities: PUBLIC_FACILITIES.filter(
      (f) =>
        f.name[lang].toLowerCase().includes(q) ||
        f.name.en.toLowerCase().includes(q) ||
        f.areaLabel[lang].toLowerCase().includes(q)
    ).slice(0, 4),
    updates: updates
      .filter(
        (u) =>
          u.title[lang].toLowerCase().includes(q) ||
          u.title.en.toLowerCase().includes(q) ||
          u.shortDescription[lang].toLowerCase().includes(q)
      )
      .slice(0, 4),
    news: NEWS_ARTICLES.filter(
      (n) =>
        n.title[lang].toLowerCase().includes(q) ||
        n.title.en.toLowerCase().includes(q) ||
        n.summary[lang].toLowerCase().includes(q)
    ).slice(0, 4),
    projects: DEVELOPMENT_PROJECTS.filter(
      (p) =>
        p.name[lang].toLowerCase().includes(q) ||
        p.name.en.toLowerCase().includes(q) ||
        p.location[lang].toLowerCase().includes(q)
    ).slice(0, 4),
    issues: issues
      .filter(
        (i) =>
          i.id.toLowerCase().includes(q) ||
          i.title[lang].toLowerCase().includes(q) ||
          i.title.en.toLowerCase().includes(q) ||
          i.landmark[lang].toLowerCase().includes(q)
      )
      .slice(0, 4),
  };
}
