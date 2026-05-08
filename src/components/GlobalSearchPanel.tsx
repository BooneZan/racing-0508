import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Car, Database, Gamepad2, Newspaper, Search, Trophy, Users, X } from 'lucide-react';
import { MOCK_CAROUSEL, MOCK_FOCUS_ENTITIES, MOCK_NEWS, MOCK_RACES } from '../constants';
import { useApp } from '../AppContext';
import { RacingEntity } from '../types';

type SearchResult =
  | { id: string; title: string; subtitle: string; kind: 'news'; keywords: string; action: () => void }
  | { id: string; title: string; subtitle: string; kind: 'race'; keywords: string; action: () => void }
  | { id: string; title: string; subtitle: string; kind: 'entity'; keywords: string; entity: RacingEntity; action: () => void }
  | { id: string; title: string; subtitle: string; kind: 'gear' | 'game' | 'feedback'; keywords: string; action: () => void };

const simResults = [
  { id: 'eq-r12', title: 'Moza R12 直驱基座', subtitle: '模拟 · 设备库 · 12Nm / PC', kind: 'gear' as const, keywords: 'moza r12 基座 方向盘 直驱 设备' },
  { id: 'eq-p1000', title: 'Simagic P1000 踏板', subtitle: '模拟 · 设备库 · 称重踏板', kind: 'gear' as const, keywords: 'simagic p1000 踏板 刹车 设备' },
  { id: 'iracing', title: 'iRacing 游戏专区', subtitle: '模拟 · 游戏 · Rookie / IMSA / 耐力赛', kind: 'game' as const, keywords: 'iracing 游戏 rookie imsa rating 耐力赛' },
  { id: 'acc', title: 'ACC 游戏专区', subtitle: '模拟 · 游戏 · GT3 / 设置 / 联机', kind: 'game' as const, keywords: 'acc assetto corsa competizione gt3 设置 lfm' },
  { id: 'feedback', title: '反馈与共创中心', subtitle: '社区 · 建议 / 纠错 / 投票 / 更新日志', kind: 'feedback' as const, keywords: '反馈 建议 纠错 bug 共创 更新日志' },
];

const iconMap = {
  news: Newspaper,
  race: Trophy,
  entity: Users,
  gear: Database,
  game: Gamepad2,
  feedback: Car,
} as const;

export default function GlobalSearchPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { openRoute, setMainFocus, setView } = useApp();
  const [query, setQuery] = useState('');

  const results = useMemo<SearchResult[]>(() => {
    const newsResults: SearchResult[] = [...MOCK_CAROUSEL, ...MOCK_NEWS].map(item => ({
      id: `news-${item.id}`,
      title: item.title,
      subtitle: `${item.source} · ${item.time}`,
      kind: 'news',
      keywords: `${item.title} ${item.summary || ''} ${item.tags.join(' ')} ${item.category || ''}`,
      action: () => openRoute({ view: 'home', kind: 'news', id: item.id }),
    }));

    const raceResults: SearchResult[] = MOCK_RACES.map(item => ({
      id: `race-${item.id}`,
      title: item.name,
      subtitle: `${item.circuit} · ${item.date}`,
      kind: 'race',
      keywords: `${item.name} ${item.circuit} ${item.seriesId} ${item.status}`,
      action: () => openRoute({ view: 'races', kind: 'race', id: item.id, tab: item.status === 'LIVE' ? 'live' : 'schedule' }),
    }));

    const entityResults: SearchResult[] = MOCK_FOCUS_ENTITIES.map(entity => ({
      id: `entity-${entity.id}`,
      title: entity.name,
      subtitle: `${entity.seriesId.toUpperCase()} · ${entity.type === 'TEAM' ? '车队' : '车手'}`,
      kind: 'entity',
      entity,
      keywords: `${entity.name} ${entity.seriesId} ${entity.type} ${entity.nationality || ''} ${entity.headquarters || ''}`,
      action: () => {
        setMainFocus(entity);
        setView('focus');
      },
    }));

    const simulationResults: SearchResult[] = simResults.map(item => ({
      ...item,
      action: () => {
        if (item.kind === 'feedback') {
          openRoute({ view: 'community', kind: 'feedback' });
          return;
        }
        openRoute({ view: 'gear', kind: item.kind, id: item.id });
      },
    }));

    return [...newsResults, ...raceResults, ...entityResults, ...simulationResults];
  }, [openRoute, setMainFocus, setView]);

  if (!open) return null;

  const normalizedQuery = query.trim().toLowerCase();
  const visibleResults = normalizedQuery
    ? results.filter(item => `${item.title} ${item.subtitle} ${item.keywords}`.toLowerCase().includes(normalizedQuery)).slice(0, 12)
    : results.slice(0, 10);

  const openResult = (item: SearchResult) => {
    item.action();
    setQuery('');
    onClose();
  };

  return (
    <>
      <motion.button
        type="button"
        aria-label="关闭搜索"
        className="fixed inset-0 z-[60] bg-slate-950/20 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, y: -10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, scale: 0.98 }}
        className="fixed left-0 right-0 top-16 z-[70] px-4"
      >
        <div className="w-full max-w-md mx-auto glass-morphism rounded-[2rem] border border-white/80 shadow-2xl p-4 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex-1 rounded-2xl bg-white border border-slate-100 px-3 py-2.5 flex items-center gap-2 shadow-sm">
              <Search className="w-4 h-4 text-racing-red" />
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="搜新闻、赛事、车队、车手、设备、游戏"
                className="flex-1 min-w-0 bg-transparent outline-none text-[13px] font-bold text-slate-700 placeholder:text-slate-300"
              />
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center active:scale-95"
              aria-label="关闭"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {['法拉利', 'F1', 'ACC', 'Moza', '反馈'].map(keyword => (
              <button
                key={keyword}
                type="button"
                onClick={() => setQuery(keyword)}
                className="px-3 py-1.5 rounded-full bg-white border border-slate-100 text-[9px] font-black text-slate-500 active:scale-95"
              >
                {keyword}
              </button>
            ))}
          </div>

          <div className="space-y-3 max-h-[60vh] overflow-y-auto no-scrollbar">
            {visibleResults.map(item => {
              const Icon = iconMap[item.kind];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openResult(item)}
                  className="w-full rounded-[1.5rem] bg-white border border-slate-100 p-4 text-left shadow-sm active:scale-[0.99] transition-all flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-2xl bg-racing-red/5 border border-racing-red/10 text-racing-red flex items-center justify-center flex-none">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-[12px] font-black text-slate-900 truncate">{item.title}</h4>
                    <p className="mt-1 text-[10px] font-bold text-slate-400 truncate">{item.subtitle}</p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-300 flex-none" />
                </button>
              );
            })}
            {visibleResults.length === 0 && (
              <div className="rounded-[1.5rem] bg-white border border-dashed border-slate-200 p-6 text-center">
                <Search className="w-6 h-6 text-slate-300 mx-auto" />
                <p className="mt-3 text-[12px] font-black text-slate-500">没有找到匹配内容</p>
                <p className="mt-1 text-[10px] font-bold text-slate-400">可以去反馈专区提交你想要补充的资料。</p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </>
  );
}
