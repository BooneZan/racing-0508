import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { AppNotification, RacingEntity, SavedItem, UserProfile } from './types';
import { MOCK_FOCUS_ENTITIES } from './constants';

export type AppView = 'home' | 'races' | 'focus' | 'community' | 'gear' | 'profile';
export type RaceTab = 'news' | 'schedule' | 'results' | 'standings' | 'live' | 'data';
export type AppRouteKind = 'news' | 'race' | 'post' | 'compose' | 'feedback' | 'gear' | 'game' | 'brand' | 'setup';
export type AppLanguage = 'zh' | 'en';

export interface AppRouteIntent {
  view: AppView;
  kind: AppRouteKind;
  id?: string;
  tab?: RaceTab;
  nonce: number;
}

interface AppContextType {
  mainFocus: RacingEntity;
  setMainFocus: (entity: RacingEntity) => void;
  userProfile: UserProfile;
  setUserProfile: (profile: UserProfile) => void;
  savedItems: SavedItem[];
  saveItem: (item: SavedItem) => void;
  removeSavedItem: (id: string) => void;
  toggleSavedItem: (item: SavedItem) => void;
  isSavedItem: (id: string) => boolean;
  notifications: AppNotification[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  setView: (view: AppView) => void;
  raceTab: RaceTab;
  setRaceTab: (tab: RaceTab) => void;
  routeIntent: AppRouteIntent | null;
  openRoute: (intent: Omit<AppRouteIntent, 'nonce'>) => void;
  clearRouteIntent: () => void;
  language: AppLanguage;
  setLanguage: (language: AppLanguage) => void;
  isZh: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const DEFAULT_USER_PROFILE: UserProfile = {
  name: 'Aiboo Racing',
  handle: '@aiboo_racing',
  avatar: 'https://api.dicebear.com/8.x/avataaars/svg?seed=AibooRacing',
  bio: '周末跑 ACC，平时研究设备和 F1 策略。',
  team: 'Intake Garage',
  level: '模拟车手 Lv.18',
  bestLap: 'ACC · Monza GT3 1:47.8',
  favoriteGames: ['ACC', 'iRacing', 'EA WRC'],
  rig: ['Moza R12', 'Simagic P1000', '34 寸单屏', 'GT Omega ART'],
  collections: ['设备参数页', 'FFB 设置模板', '社区比赛报名']
};

const DEFAULT_SAVED_ITEMS: SavedItem[] = [
  { id: 'gear-eq-r12', title: 'Moza R12 直驱基座参数页', type: 'gear', meta: '设备库 · 12Nm · PC' },
  { id: 'setup-acc-ffb', title: 'ACC GT3 入门 FFB 设置模板', type: 'gear', meta: '设置分享 · 入门 / 进阶' },
  { id: 'race-f1-italy', title: '2024 意大利大奖赛实时中心', type: 'race', meta: '赛事 · Live Text' }
];

const DEFAULT_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n-race-live',
    title: '意大利大奖赛正在进行',
    message: '第 42 圈，法拉利仍在领跑，Live Text 已更新。',
    time: '刚刚',
    type: 'race',
    read: false
  },
  {
    id: 'n-focus-ferrari',
    title: '主关注情报更新',
    message: 'Scuderia Ferrari 新增 2 条新闻和 1 条社区热帖。',
    time: '14 分钟前',
    type: 'focus',
    read: false
  },
  {
    id: 'n-community-reply',
    title: '社区有人回复你',
    message: 'RigLab_老高 回复了你的设备咨询：先看踏板升级。',
    time: '1 小时前',
    type: 'community',
    read: true
  },
  {
    id: 'n-sim-event',
    title: '模拟社区赛开放报名',
    message: 'ACC 蒙扎夜赛 48 人报名中，可在模拟活动页查看。',
    time: '今天',
    type: 'system',
    read: true
  }
];

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Local prototype only: ignore storage quota/private-mode failures.
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [mainFocus, setMainFocus] = useState<RacingEntity>(() => {
    const storedFocusId = readStorage<string>('intake.mainFocusId', MOCK_FOCUS_ENTITIES[0].id);
    return MOCK_FOCUS_ENTITIES.find(entity => entity.id === storedFocusId) || MOCK_FOCUS_ENTITIES[0];
  });
  const [userProfile, setUserProfile] = useState<UserProfile>(() => readStorage('intake.userProfile', DEFAULT_USER_PROFILE));
  const [savedItems, setSavedItems] = useState<SavedItem[]>(() => readStorage('intake.savedItems', DEFAULT_SAVED_ITEMS));
  const [notifications, setNotifications] = useState<AppNotification[]>(() => readStorage('intake.notifications', DEFAULT_NOTIFICATIONS));
  const [activeView, setActiveView] = useState<AppView>('home');
  const [raceTab, setRaceTab] = useState<RaceTab>('schedule');
  const [routeIntent, setRouteIntent] = useState<AppRouteIntent | null>(null);
  const [language, setLanguage] = useState<AppLanguage>(() => {
    const stored = readStorage<AppLanguage>('intake.language', 'zh');
    return stored === 'en' ? 'en' : 'zh';
  });
  const unreadCount = notifications.filter(notification => !notification.read).length;
  const isSavedItem = (id: string) => savedItems.some(item => item.id === id);
  const saveItem = (item: SavedItem) => {
    setSavedItems(previous => previous.some(saved => saved.id === item.id) ? previous : [item, ...previous]);
  };
  const removeSavedItem = (id: string) => {
    setSavedItems(previous => previous.filter(item => item.id !== id));
  };
  const toggleSavedItem = (item: SavedItem) => {
    setSavedItems(previous => previous.some(saved => saved.id === item.id)
      ? previous.filter(saved => saved.id !== item.id)
      : [item, ...previous]
    );
  };
  const markNotificationRead = (id: string) => {
    setNotifications(previous => previous.map(notification => notification.id === id ? { ...notification, read: true } : notification));
  };
  const markAllNotificationsRead = () => {
    setNotifications(previous => previous.map(notification => ({ ...notification, read: true })));
  };
  const openRoute = (intent: Omit<AppRouteIntent, 'nonce'>) => {
    if (intent.tab) setRaceTab(intent.tab);
    setActiveView(intent.view);
    setRouteIntent({ ...intent, nonce: Date.now() });
  };
  const clearRouteIntent = () => {
    setRouteIntent(null);
  };

  useEffect(() => {
    writeStorage('intake.mainFocusId', mainFocus.id);
  }, [mainFocus.id]);

  useEffect(() => {
    writeStorage('intake.userProfile', userProfile);
  }, [userProfile]);

  useEffect(() => {
    writeStorage('intake.savedItems', savedItems);
  }, [savedItems]);

  useEffect(() => {
    writeStorage('intake.notifications', notifications);
  }, [notifications]);

  useEffect(() => {
    writeStorage('intake.language', language);
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
  }, [language]);

  return (
    <AppContext.Provider value={{ 
      mainFocus, 
      setMainFocus, 
      userProfile,
      setUserProfile,
      savedItems,
      saveItem,
      removeSavedItem,
      toggleSavedItem,
      isSavedItem,
      notifications,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
      activeView, 
      setActiveView,
      setView: setActiveView,
      raceTab,
      setRaceTab,
      routeIntent,
      openRoute,
      clearRouteIntent,
      language,
      setLanguage,
      isZh: language === 'zh'
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
