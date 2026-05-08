import { useEffect, useMemo, useState } from 'react';
import { DriverStanding, NewsItem, RaceEvent, RaceSession, TeamStanding } from '../types';

const meta = import.meta as ImportMeta & { env?: Record<string, string | undefined> };
export const APP_API_BASE = meta.env?.VITE_API_BASE_URL || 'http://localhost:8080';

export interface AppF1Overview {
  season: string;
  generatedAt: string;
  sourceNote?: string;
  sources?: string[];
  races: AppRacePayload[];
  currentRace?: AppRacePayload | null;
  nextRace?: AppRacePayload | null;
  latestCompletedRace?: AppRacePayload | null;
  driverStandings: AppDriverStandingPayload[];
  constructorStandings: AppConstructorStandingPayload[];
  latestResults?: AppRaceResultsPayload;
  latestSession?: Record<string, unknown> | null;
  live?: {
    sessionKey?: string;
    note?: string;
    session?: Record<string, unknown>;
    drivers?: Record<string, unknown>[];
    weather?: Record<string, unknown>[];
    raceControl?: Record<string, unknown>[];
    laps?: Record<string, unknown>[];
  };
}

export interface AppRacePayload {
  id: string;
  seriesId: string;
  season: string;
  round: string;
  name: string;
  circuit: string;
  circuitId?: string;
  locality?: string;
  country?: string;
  date: string;
  time?: string;
  localTime?: string;
  countdown?: string;
  status: 'UPCOMING' | 'LIVE' | 'FINISHED';
  sessions?: AppSessionPayload[];
  currentSession?: AppSessionPayload | null;
  nextSession?: AppSessionPayload | null;
  url?: string;
}

export interface AppSessionPayload {
  id: string;
  code?: string;
  name: string;
  date?: string;
  time?: string;
  localTime?: string;
  status: 'UPCOMING' | 'LIVE' | 'FINISHED';
}

export interface AppDriverStandingPayload {
  position: number;
  driver: string;
  driverId?: string;
  number?: string;
  nationality?: string;
  team: string;
  points: number;
  wins?: number;
  trend?: 'up' | 'down' | 'steady';
  headshot?: string;
  teamColor?: string;
}

export interface AppConstructorStandingPayload {
  position: number;
  team: string;
  constructorId?: string;
  nationality?: string;
  points: number;
  wins?: number;
}

export interface AppRaceResultsPayload {
  season: string;
  round: string;
  race?: Record<string, unknown>;
  raceRows: AppResultRowPayload[];
  qualifyingRows: AppQualifyingRowPayload[];
  pitStopRows?: Record<string, unknown>[];
  source: string;
  updatedAt: string;
}

export interface AppResultRowPayload {
  pos: string;
  driver: string;
  team: string;
  laps: string;
  time: string;
  avg: string;
  stops: string;
  points: string;
  chassis: string;
  engine: string;
  reason: string;
}

export interface AppQualifyingRowPayload {
  pos: string;
  driver: string;
  team: string;
  q1?: string;
  q2?: string;
  q3?: string;
}

interface LiveDataState {
  overview: AppF1Overview | null;
  news: NewsItem[];
  loading: boolean;
  error: string;
}

interface CachedLiveData {
  savedAt: number;
  overview: AppF1Overview | null;
  news: NewsItem[];
}

const LIVE_CACHE_MAX_AGE = 1000 * 60 * 60 * 3;

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${APP_API_BASE}${path}`, { signal });
  if (!response.ok) throw new Error(`API ${response.status}: ${await response.text()}`);
  return response.json() as Promise<T>;
}

function liveCacheKey(season: string, limit: number) {
  return `intake.liveData.v2.${season}.${limit}`;
}

function readLiveCache(season: string, limit: number): CachedLiveData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(liveCacheKey(season, limit));
    if (!raw) return null;
    const cached = JSON.parse(raw) as CachedLiveData;
    if (!cached.savedAt || Date.now() - cached.savedAt > LIVE_CACHE_MAX_AGE) return null;
    return {
      savedAt: cached.savedAt,
      overview: cached.overview || null,
      news: Array.isArray(cached.news) ? cached.news : [],
    };
  } catch {
    return null;
  }
}

function writeLiveCache(season: string, limit: number, partial: Partial<CachedLiveData>) {
  if (typeof window === 'undefined') return;
  try {
    const existing = readLiveCache(season, limit) || { savedAt: 0, overview: null, news: [] };
    window.localStorage.setItem(liveCacheKey(season, limit), JSON.stringify({
      ...existing,
      ...partial,
      savedAt: Date.now(),
    }));
  } catch {
    // Best-effort cache for prototype stability.
  }
}

export function useRacingLiveData(season = 'current', limit = 12) {
  const [state, setState] = useState<LiveDataState>(() => {
    const cached = readLiveCache(season, limit);
    return {
      overview: cached?.overview || null,
      news: cached?.news || [],
      loading: true,
      error: '',
    };
  });

  useEffect(() => {
    const controller = new AbortController();
    const cached = readLiveCache(season, limit);
    const errors: string[] = [];
    let finished = 0;

    setState({
      overview: cached?.overview || null,
      news: cached?.news || [],
      loading: true,
      error: '',
    });

    const finishOne = () => {
      finished += 1;
      if (finished < 2 || controller.signal.aborted) return;
      setState(previous => ({
        ...previous,
        loading: false,
        error: errors.join(' · '),
      }));
    };

    fetchF1Overview(season, controller.signal)
      .then(overview => {
        if (controller.signal.aborted) return;
        writeLiveCache(season, limit, { overview });
        setState(previous => ({ ...previous, overview, error: '' }));
      })
      .catch(error => {
        if (!controller.signal.aborted) {
          errors.push(error instanceof Error ? `赛历同步失败：${error.message}` : '赛历同步失败');
        }
      })
      .finally(finishOne);

    fetchLatestNews(limit, controller.signal)
      .then(news => {
        if (controller.signal.aborted) return;
        writeLiveCache(season, limit, { news });
        setState(previous => ({ ...previous, news, error: '' }));
      })
      .catch(error => {
        if (!controller.signal.aborted) {
          errors.push(error instanceof Error ? `新闻同步失败：${error.message}` : '新闻同步失败');
        }
      })
      .finally(finishOne);

    return () => controller.abort();
  }, [season, limit]);

  return useMemo(() => state, [state]);
}

export function fetchF1Overview(season = 'current', signal?: AbortSignal) {
  return request<AppF1Overview>(`/api/app/f1/overview?season=${encodeURIComponent(season)}`, signal);
}

export function fetchF1Results(season: string, round: string, signal?: AbortSignal) {
  return request<AppRaceResultsPayload>(`/api/app/f1/results?season=${encodeURIComponent(season)}&round=${encodeURIComponent(round)}`, signal);
}

export async function fetchLatestNews(limit = 12, signal?: AbortSignal) {
  const rows = await request<Array<Record<string, unknown>>>(`/api/app/news/latest?feed=f1&limit=${limit}`, signal);
  return rows.map(newsFromApi);
}

export function newsFromApi(item: Record<string, unknown>): NewsItem {
  return {
    id: String(item.id || item.link || crypto.randomUUID()),
    title: String(item.titleZh || item.title || '最新赛车新闻'),
    titleZh: String(item.titleZh || item.title || '最新赛车新闻'),
    titleEn: String(item.titleEn || item.title || ''),
    summary: String(item.summaryZh || item.summary || ''),
    summaryZh: String(item.summaryZh || item.summary || ''),
    summaryEn: String(item.summaryEn || item.summary || ''),
    body: String(item.bodyZh || item.body || item.summaryZh || item.summary || ''),
    bodyZh: String(item.bodyZh || item.body || item.summaryZh || item.summary || ''),
    bodyEn: String(item.bodyEn || item.body || item.summaryEn || item.summary || ''),
    source: String(item.source || 'Motorsport.com'),
    time: String(item.timeZh || item.time || ''),
    timeZh: String(item.timeZh || item.time || ''),
    timeEn: String(item.timeEn || item.time || ''),
    category: String(item.categoryZh || item.category || 'Formula 1'),
    categoryZh: String(item.categoryZh || item.category || 'Formula 1'),
    categoryEn: String(item.categoryEn || item.category || 'Formula 1'),
    image: String(item.image || 'https://cdn-6.motorsport.com/images/amp/2Qe8GqP2/s6/andrea-kimi-antonelli-mercedes-2.jpg'),
    tags: Array.isArray(item.tags) ? item.tags.map(String) : ['F1', 'NEWS'],
    link: String(item.link || ''),
    publishedAt: String(item.publishedAt || ''),
  };
}

export function raceFromApi(item: AppRacePayload): RaceEvent {
  const sessions = (item.sessions || []).map(sessionFromApi);
  return {
    id: item.id,
    seriesId: 'f1',
    season: item.season,
    round: item.round,
    name: item.name,
    circuit: item.circuit,
    date: item.localTime || item.date,
    localTime: item.localTime,
    country: item.country,
    locality: item.locality,
    countdown: item.countdown,
    sessions,
    status: item.status,
    currentSession: item.currentSession ? sessionFromApi(item.currentSession) : null,
    nextSession: item.nextSession ? sessionFromApi(item.nextSession) : null,
  };
}

export function sessionFromApi(item: AppSessionPayload): RaceSession {
  return {
    id: item.id,
    name: item.name,
    time: item.localTime || item.time || item.date || '',
    localTime: item.localTime,
    status: item.status,
  };
}

export function driverStandingFromApi(row: AppDriverStandingPayload): DriverStanding {
  return {
    position: Number(row.position || 0),
    driver: row.driver,
    team: row.team,
    points: Number(row.points || 0),
    trend: row.trend || 'steady',
  };
}

export function teamStandingFromApi(row: AppConstructorStandingPayload): TeamStanding {
  return {
    position: Number(row.position || 0),
    team: row.team,
    points: Number(row.points || 0),
  };
}
