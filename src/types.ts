/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type FocusType = 'TEAM' | 'DRIVER' | 'BRAND';

export interface RacingEntity {
  id: string;
  seriesId: string;
  name: string;
  image: string;
  color: string;
  type: 'TEAM' | 'DRIVER';
  // 详细资料
  founded?: string; // 车队成立年份
  headquarters?: string; // 车队总部
  dob?: string; // 车手出生日期
  nationality?: string; // 车手国籍
  championships: number; // 冠军数量
  bio: string; // 简介
  recentRank?: string; // 最近排名
}

export interface NewsItem {
  id: string;
  title: string;
  titleZh?: string;
  titleEn?: string;
  summary?: string;
  summaryZh?: string;
  summaryEn?: string;
  body?: string;
  bodyZh?: string;
  bodyEn?: string;
  source: string;
  time: string;
  timeZh?: string;
  timeEn?: string;
  category?: string;
  categoryZh?: string;
  categoryEn?: string;
  image: string;
  tags: string[];
  link?: string;
  publishedAt?: string;
}

export interface RaceSeries {
  id: string;
  name: string;
  logo: string;
  description: string;
}

export interface DriverStanding {
  position: number;
  driver: string;
  team: string;
  points: number;
  trend: 'up' | 'down' | 'steady';
}

export interface TeamStanding {
  position: number;
  team: string;
  points: number;
}

export interface TeamData {
  id: string;
  name: string;
  logo: string;
  base: string;
  drivers: string[];
  championships: number;
  carImage: string;
  color: string;
}

export interface TrackDetail {
  length: string;
  laps: number;
  record: {
    time: string;
    driver: string;
    year: number;
  };
  turns: number;
  difficulty: 1 | 2 | 3 | 4 | 5;
}

export interface RaceSession {
  id: string;
  name: string;
  time: string;
  status: 'UPCOMING' | 'LIVE' | 'FINISHED';
  result?: string;
  laps?: number;
  localTime?: string;
}

export interface RaceEvent {
  id: string;
  seriesId: string;
  name: string;
  circuit: string;
  date: string;
  sessions: RaceSession[];
  status: 'UPCOMING' | 'LIVE' | 'FINISHED';
  trackDetail?: TrackDetail;
  round?: string;
  season?: string;
  country?: string;
  locality?: string;
  localTime?: string;
  countdown?: string;
  currentSession?: RaceSession | null;
  nextSession?: RaceSession | null;
}

export interface SimSetup {
  id: string;
  game: string;
  car: string;
  track: string;
  author: string;
  settings: Record<string, string>;
  difficulty: string;
}

export interface SimTool {
  id: string;
  label: string;
  icon: string;
}

export interface GearItem {
  id: string;
  brand: string;
  name: string;
  type: string;
  price: string;
  rating: number;
  image: string;
  specs: Record<string, string>;
}

export interface CommunityPost {
  id: string;
  author: string;
  authorAvatar: string;
  title: string;
  content: string;
  likes: number;
  comments: number;
  tags: string[];
}

export interface UserProfile {
  name: string;
  handle: string;
  avatar: string;
  bio: string;
  team: string;
  level: string;
  bestLap: string;
  favoriteGames: string[];
  rig: string[];
  collections: string[];
}

export interface SavedItem {
  id: string;
  title: string;
  type: 'news' | 'race' | 'gear' | 'post';
  meta: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'race' | 'community' | 'system' | 'focus';
  read: boolean;
}
