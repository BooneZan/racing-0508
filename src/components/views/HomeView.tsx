import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Heart, Share2, Activity, Calendar, Clock, Map, Radio, ChevronRight, Bookmark, Check, ArrowLeft, MessageCircle } from 'lucide-react';
import { MOCK_NEWS, MOCK_CAROUSEL } from '../../constants';
import { useApp } from '../../AppContext';
import { NewsItem } from '../../types';
import CommentThread from '../CommentThread';
import { raceFromApi, useRacingLiveData } from '../../services/liveApi';
import { localizeCountdown, localizeRaceTime, localizeSessionName, pickNewsText, ui } from '../../i18n';

export default function HomeView() {
  const { setView, setRaceTab, toggleSavedItem, isSavedItem, routeIntent, clearRouteIntent, openRoute, language } = useApp();
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [shareToast, setShareToast] = useState('');
  const { overview, news: liveNews, loading, error } = useRacingLiveData('current', 14);
  const localizedLiveNews = useMemo(() => liveNews.map(item => pickNewsText(item, language)), [liveNews, language]);
  const carouselNews = localizedLiveNews.length ? localizedLiveNews.slice(0, 5) : MOCK_CAROUSEL.map(item => pickNewsText(item, language));
  const feedNews = localizedLiveNews.length ? (localizedLiveNews.length > 5 ? localizedLiveNews.slice(5, 12) : localizedLiveNews) : MOCK_NEWS.map(item => pickNewsText(item, language));
  const allDisplayNews = useMemo(() => [...carouselNews, ...feedNews], [carouselNews, feedNews]);
  const liveRace = overview?.currentRace ? raceFromApi(overview.currentRace) : undefined;
  const upcomingRace = overview?.nextRace ? raceFromApi(overview.nextRace) : undefined;
  const lastRace = overview?.latestCompletedRace ? raceFromApi(overview.latestCompletedRace) : undefined;
  const isLive = Boolean(liveRace);
  const raceHub = liveRace || upcomingRace || lastRace;
  const raceMode = liveRace ? 'live' : upcomingRace ? 'next' : 'last';
  const activeSession = raceHub?.currentSession || raceHub?.nextSession || raceHub?.sessions?.find(session => session.status !== 'FINISHED') || raceHub?.sessions?.[0];
  const raceCountdown = localizeCountdown(raceHub?.countdown, language);
  const raceLocalTime = localizeRaceTime(raceHub?.localTime || raceHub?.date, language);
  const sessionName = localizeSessionName(activeSession?.name, language);
  const sessionTime = localizeRaceTime(activeSession?.localTime || activeSession?.time || raceHub?.localTime, language);
  const raceTitle = raceHub?.name || ui(language, '正在同步 2026 F1 赛历', 'Syncing 2026 F1 Calendar');
  const raceCircuit = raceHub?.circuit || (error ? ui(language, '请检查后端或外部数据源', 'Check backend or data providers') : 'Jolpica-F1 / OpenF1');
  const raceBadge = raceHub
    ? (isLive ? (sessionName || 'LIVE') : (raceCountdown || ui(language, '待定', 'TBC')))
    : (loading ? ui(language, '同步中', 'Syncing') : ui(language, '待重试', 'Retry'));
  const saveNews = (item: NewsItem) => {
    toggleSavedItem({
      id: `news-${item.id}`,
      title: item.title,
      type: 'news',
      meta: `${item.source} · ${item.time}`
    });
  };
  const shareNews = (item: NewsItem) => {
    const shareText = `INTAKE RACING · ${item.title}`;
    void navigator.clipboard?.writeText(shareText);
    setShareToast(ui(language, '分享链接已准备好', 'Share text copied'));
    window.setTimeout(() => setShareToast(''), 1500);
  };

  useEffect(() => {
    if (routeIntent?.view !== 'home' || routeIntent.kind !== 'news') return;
    const targetNews = allDisplayNews.find(item => item.id === routeIntent.id);
    if (targetNews) setSelectedNews(targetNews);
    clearRouteIntent();
  }, [routeIntent, clearRouteIntent, allDisplayNews]);

  if (selectedNews) {
    return (
      <div className="space-y-5 pb-10">
        <button
          onClick={() => setSelectedNews(null)}
          className="flex items-center gap-2 text-[11px] font-black text-slate-500 active:text-racing-red"
        >
          <ArrowLeft className="w-4 h-4" /> {ui(language, '返回新闻', 'Back to News')}
        </button>

        <div className="glass-morphism rounded-[2rem] overflow-hidden border border-white/80 shadow-premium">
          <div className="h-56 relative">
            <img src={selectedNews.image} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5">
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="text-[9px] font-black bg-racing-red text-white px-2 py-1 rounded-full">{selectedNews.category || ui(language, '快讯', 'News')}</span>
                <span className="text-[9px] font-black bg-white/15 text-white px-2 py-1 rounded-full">{selectedNews.source}</span>
                <span className="text-[9px] font-black bg-white/15 text-white px-2 py-1 rounded-full">{selectedNews.time}</span>
              </div>
              <h2 className="text-[22px] font-display font-black italic text-white leading-tight">{selectedNews.title}</h2>
            </div>
          </div>

          <div className="p-5 space-y-5">
            <ArticleBody
              text={selectedNews.body || selectedNews.summary}
              fallback={ui(language, '这条新闻已关联赛事、资料和社区讨论，方便从首页快速进入深度阅读。', 'This story is linked to race data, profiles, and community discussion.')}
            />

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => saveNews(selectedNews)}
                className={`h-12 rounded-2xl border flex items-center justify-center gap-2 text-[11px] font-black active:scale-[0.98] ${isSavedItem(`news-${selectedNews.id}`) ? 'bg-racing-red/5 border-racing-red/10 text-racing-red' : 'bg-white border-slate-100 text-slate-600'}`}
              >
                <Bookmark className="w-4 h-4" />
                {isSavedItem(`news-${selectedNews.id}`) ? ui(language, '已收藏', 'Saved') : ui(language, '收藏', 'Save')}
              </button>
              <button
                onClick={() => openRoute({ view: 'community', kind: 'feedback', id: 'compose' })}
                className="h-12 rounded-2xl bg-white border border-slate-100 text-slate-600 flex items-center justify-center gap-1.5 text-[10px] font-black active:scale-[0.98]"
              >
                <MessageCircle className="w-4 h-4" />
                {ui(language, '纠错', 'Report')}
              </button>
              <button
                onClick={() => shareNews(selectedNews)}
                className="h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center gap-2 text-[11px] font-black active:scale-[0.98]"
              >
                <Share2 className="w-4 h-4" />
                {ui(language, '分享', 'Share')}
              </button>
            </div>

            <div className="space-y-3">
              {[
                { title: ui(language, '为什么重要', 'Why It Matters'), text: ui(language, '新闻会和赛事、车队、车手、设备标签关联，读者能沿着同一条线追踪背景、数据和讨论。', 'Stories are connected to races, teams, drivers, and equipment tags so readers can follow the context, data, and discussion.') },
                { title: ui(language, '可继续讨论', 'Keep Discussing'), text: ui(language, '用户读完可以在评论区直接交流，也可以进入社区开帖、给车手评分，或者收藏到个人页稍后再看。', 'After reading, users can comment, post in the community, rate drivers, or save the story for later.') },
              ].map(section => (
                <div key={section.title} className="rounded-[1.5rem] bg-white border border-slate-100 p-4">
                  <h4 className="text-[12px] font-black text-slate-900">{section.title}</h4>
                  <p className="text-[11px] font-bold text-slate-500 leading-relaxed mt-2">{section.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <CommentThread
          contentId={`home-news-${selectedNews.id}`}
          title={ui(language, '新闻评论', 'News Comments')}
          initialComments={buildNewsComments(selectedNews)}
        />

        {shareToast && (
          <div className="fixed left-0 right-0 bottom-28 z-[90] px-4 pointer-events-none">
            <div className="max-w-md mx-auto rounded-2xl bg-slate-900 text-white px-4 py-3 text-[11px] font-black flex items-center gap-2 shadow-2xl">
              <Check className="w-4 h-4 text-green-400" />
              {shareToast}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-10">
      {/* 横向资讯轮播 */}
      <div className="overflow-x-auto no-scrollbar snap-x snap-mandatory">
        <div className="flex gap-4 pb-2">
          {carouselNews.map((item, index) => (
            <motion.div
              key={item.id}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedNews(item)}
              className="relative h-48 w-full flex-none snap-start rounded-[1.75rem] overflow-hidden group shadow-2xl border border-white/50 cursor-pointer"
              aria-label={item.title}
            >
              <img
                src={item.image}
                className="w-full h-full object-cover scale-105 group-hover:scale-100 transition-transform duration-[3000ms] ease-out"
                alt=""
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/20 to-transparent" />
              <div className="absolute top-5 right-5 text-[10px] font-black text-white/80 tabular-nums">
                {String(index + 1).padStart(2, '0')} / {String(carouselNews.length).padStart(2, '0')}
              </div>
              <div className="absolute bottom-6 left-6 right-6">
                <div className="flex gap-2 mb-3">
                  {item.tags.map(tag => (
                    <span key={tag} className="text-[9px] font-bold bg-white/10 backdrop-blur-md text-white px-2 py-0.5 rounded border border-white/20">
                      {tag === 'FEATURED' ? '专题' : tag}
                    </span>
                  ))}
                </div>
                <h3 className="text-[18px] font-bold leading-tight text-white italic line-clamp-2">
                  {item.title}
                </h3>
                <p className="text-[10px] font-black text-white/60 mt-2 uppercase tracking-widest">{item.source} · {item.time}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* 比赛日模块 */}
      <div className={`glass-morphism rounded-[1.75rem] p-4 border relative overflow-hidden ${isLive ? 'border-racing-red/20' : 'border-white/80'}`}>
        <div className="absolute -right-6 -top-6 w-24 h-24 bg-racing-red/5 rounded-full blur-2xl" />

        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-xl shadow-[0_0_15px_rgba(225,29,72,0.18)] ${isLive ? 'bg-racing-red' : 'bg-slate-900'}`}>
              {isLive ? <Radio className="w-3.5 h-3.5 text-white" /> : <Calendar className="w-3.5 h-3.5 text-white" />}
            </div>
            <div>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.25em]">{ui(language, '比赛日', 'Race Day')}</p>
              <p className={`text-[9px] font-black italic tabular-nums ${isLive ? 'text-racing-red' : 'text-slate-500'}`}>
                {raceHub ? (raceMode === 'live' ? ui(language, '当前赛事 LIVE NOW', 'LIVE NOW') : raceMode === 'next' ? ui(language, '下一场赛事 NEXT RACE', 'NEXT RACE') : ui(language, '最近完赛 LAST RACE', 'LAST RACE')) : ui(language, '实时同步', 'Live Sync')}
              </p>
            </div>
          </div>

          <div className={`rounded-full px-3 py-1.5 border ${isLive ? 'bg-racing-red/5 border-racing-red/10' : 'bg-slate-100 border-slate-200'}`}>
            <span className={`text-[9px] font-black italic ${isLive ? 'text-racing-red' : 'text-slate-500'}`}>
              {raceBadge}
            </span>
          </div>
        </div>

        <div className="relative z-10 mt-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className="truncate text-[17px] font-display font-black italic text-slate-900 uppercase">{raceTitle}</h3>
              <p className="mt-1 flex items-center gap-1.5 text-[10px] font-bold text-slate-400">
                <Map className="w-3 h-3 flex-none" />
                <span className="truncate">{raceCircuit}</span>
              </p>
            </div>

            <button
              onClick={() => {
                setRaceTab(isLive ? 'live' : 'schedule');
                setView('races');
              }}
              className="shrink-0 rounded-full bg-slate-900 px-3.5 py-2.5 text-[10px] font-black text-white shadow-lg active:scale-95"
            >
              {isLive ? ui(language, '直播', 'Live') : ui(language, '赛程', 'Schedule')}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-4">
            {!raceHub ? (
              <>
                <MiniRaceStat label={ui(language, '状态', 'Status')} value={loading ? ui(language, '同步中', 'Syncing') : ui(language, '待重试', 'Retry')} alert={Boolean(error)} />
                <MiniRaceStat label={ui(language, '赛历源', 'Calendar')} value="Jolpica-F1" />
                <MiniRaceStat label={ui(language, '新闻源', 'News')} value="Motorsport" />
              </>
            ) : isLive ? (
              <>
                <MiniRaceStat label={ui(language, '场次', 'Session')} value={sessionName || ui(language, '正赛', 'Race')} />
                <MiniRaceStat label={ui(language, '时间', 'Time')} value={sessionTime || raceLocalTime || ui(language, '实时', 'Live')} />
                <MiniRaceStat label={ui(language, '来源', 'Source')} value="OpenF1" alert />
              </>
            ) : (
              <>
                <MiniRaceStat label={ui(language, '距离', 'Countdown')} value={raceCountdown || ui(language, '待定', 'TBC')} />
                <MiniRaceStat label={ui(language, '场次', 'Session')} value={sessionName || ui(language, '下一节', 'Next')} />
                <MiniRaceStat label={ui(language, '时间', 'Time')} value={sessionTime || raceLocalTime || ui(language, '待定', 'TBC')} />
              </>
            )}
          </div>

          <div className="mt-3 flex items-center gap-2 text-[10px] font-bold text-slate-400">
            {isLive ? <Activity className="w-3 h-3 text-racing-red" /> : <Clock className="w-3 h-3 text-slate-400" />}
            <span>
              {!raceHub
                ? (error || ui(language, '正在同步 2026 赛历、积分榜和比赛日信息', 'Syncing 2026 calendar, standings, and race-day data'))
                : isLive
                  ? ui(language, '当前有比赛，只显示实时赛事信息', 'A session is live, showing live race information only')
                  : `${raceLocalTime} · ${raceMode === 'next' ? ui(language, '当前无比赛，显示下一场赛程', 'No live session, showing the next race') : ui(language, '当前无后续赛程，显示最近完赛', 'No upcoming race, showing the latest completed race')}`}
            </span>
          </div>
        </div>
      </div>

      {/* 深度资讯列表 */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-black uppercase tracking-[0.1em] text-slate-800">{ui(language, '深度头条 News', 'Top Stories')}</h3>
          <button
            onClick={() => {
              setRaceTab('news');
              setView('races');
            }}
            className="text-[10px] font-bold text-slate-400"
          >
            {ui(language, '更多', 'More')} <ChevronRight className="w-3 h-3 inline" />
          </button>
        </div>
        
        <div className="space-y-4">
          {feedNews.map((item) => (
            <motion.div 
              key={item.id} 
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedNews(item)}
              className="flex gap-4 p-1 group cursor-pointer"
            >
              <div className="w-28 h-20 rounded-2xl overflow-hidden flex-none shadow-sm">
                <img src={item.image} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              </div>
              <div className="flex flex-col justify-between py-0.5">
                <h4 className="text-[13px] font-bold leading-snug line-clamp-2 group-hover:text-racing-red transition-colors text-slate-900">
                  {item.title}
                </h4>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-black text-racing-red uppercase">{item.source}</span>
                    <span className="text-[9px] text-slate-500 font-medium">· {item.time}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={(event) => {
                        event.stopPropagation();
                        saveNews(item);
                      }}
                      className={`w-7 h-7 rounded-full flex items-center justify-center border transition-colors ${isSavedItem(`news-${item.id}`) ? 'bg-racing-red/5 border-racing-red/10 text-racing-red' : 'bg-white border-slate-100 text-slate-400'}`}
                      aria-label="收藏新闻"
                    >
                      <Heart className={`w-3 h-3 ${isSavedItem(`news-${item.id}`) ? 'fill-racing-red/20' : ''}`} />
                    </button>
                    <button
                      onClick={(event) => {
                        event.stopPropagation();
                        shareNews(item);
                      }}
                      className="w-7 h-7 rounded-full bg-white border border-slate-100 flex items-center justify-center text-slate-400"
                      aria-label="分享新闻"
                    >
                      <Share2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {shareToast && (
        <div className="fixed left-0 right-0 bottom-28 z-[90] px-4 pointer-events-none">
          <div className="max-w-md mx-auto rounded-2xl bg-slate-900 text-white px-4 py-3 text-[11px] font-black flex items-center gap-2 shadow-2xl">
            <Check className="w-4 h-4 text-green-400" />
            {shareToast}
          </div>
        </div>
      )}

    </div>
  );
}

function MiniRaceStat({ label, value, alert = false }: { label: string; value: string; alert?: boolean }) {
  return (
    <div className="rounded-2xl bg-white/75 border border-slate-100 px-3 py-2.5">
      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
      <p className={`mt-1 truncate text-[11px] font-black mono-data ${alert ? 'text-racing-red' : 'text-slate-900'}`}>{value}</p>
    </div>
  );
}

function ArticleBody({ text, fallback }: { text?: string; fallback: string }) {
  const paragraphs = (text || fallback)
    .split(/\n{2,}/)
    .map(paragraph => paragraph.trim())
    .filter(Boolean);

  return (
    <div className="space-y-3">
      {paragraphs.map((paragraph, index) => (
        <p key={`${index}-${paragraph.slice(0, 16)}`} className="text-[13px] font-bold leading-relaxed text-slate-600">
          {paragraph}
        </p>
      ))}
    </div>
  );
}

function buildNewsComments(item: NewsItem) {
  return [
    {
      user: 'Pitlane_观察员',
      role: '资讯读者',
      text: `${item.source} 这条适合配一张数据卡，把关键时间线和相关车队放在一起更好追。`,
      time: '18分钟前',
      likes: 24,
    },
    {
      user: 'SimRace_CN',
      role: item.tags.includes('模拟赛车') ? '模拟玩家' : '车迷',
      text: item.tags.includes('模拟赛车')
        ? '如果能在评论区沉淀兼容平台、预算和实际手感反馈，这类内容会很有价值。'
        : '赛程、结果和车手评分入口集中在一起，比赛周刷起来会更顺。',
      time: '32分钟前',
      likes: 17,
    },
  ];
}
