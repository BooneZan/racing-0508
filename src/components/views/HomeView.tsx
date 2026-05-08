import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Heart, Share2, Activity, Calendar, Clock, Map, Radio, ChevronRight, Bookmark, Check, ArrowLeft, MessageCircle } from 'lucide-react';
import { MOCK_NEWS, MOCK_RACES, MOCK_CAROUSEL } from '../../constants';
import { useApp } from '../../AppContext';
import { NewsItem } from '../../types';
import CommentThread from '../CommentThread';

export default function HomeView() {
  const { setView, setRaceTab, toggleSavedItem, isSavedItem, routeIntent, clearRouteIntent, openRoute } = useApp();
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [shareToast, setShareToast] = useState('');
  const liveRace = MOCK_RACES.find(r => r.status === 'LIVE');
  const upcomingRace = MOCK_RACES.find(r => r.status === 'UPCOMING') || MOCK_RACES[0];
  const isLive = Boolean(liveRace);
  const raceHub = liveRace || upcomingRace;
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
    setShareToast('分享链接已准备好');
    window.setTimeout(() => setShareToast(''), 1500);
  };

  useEffect(() => {
    if (routeIntent?.view !== 'home' || routeIntent.kind !== 'news') return;
    const targetNews = [...MOCK_NEWS, ...MOCK_CAROUSEL].find(item => item.id === routeIntent.id);
    if (targetNews) setSelectedNews(targetNews);
    clearRouteIntent();
  }, [routeIntent, clearRouteIntent]);

  if (selectedNews) {
    return (
      <div className="space-y-5 pb-10">
        <button
          onClick={() => setSelectedNews(null)}
          className="flex items-center gap-2 text-[11px] font-black text-slate-500 active:text-racing-red"
        >
          <ArrowLeft className="w-4 h-4" /> 返回新闻
        </button>

        <div className="glass-morphism rounded-[2rem] overflow-hidden border border-white/80 shadow-premium">
          <div className="h-56 relative">
            <img src={selectedNews.image} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5">
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="text-[9px] font-black bg-racing-red text-white px-2 py-1 rounded-full">{selectedNews.category || '快讯'}</span>
                <span className="text-[9px] font-black bg-white/15 text-white px-2 py-1 rounded-full">{selectedNews.source}</span>
                <span className="text-[9px] font-black bg-white/15 text-white px-2 py-1 rounded-full">{selectedNews.time}</span>
              </div>
              <h2 className="text-[22px] font-display font-black italic text-white leading-tight">{selectedNews.title}</h2>
            </div>
          </div>

          <div className="p-5 space-y-5">
            <p className="text-[13px] font-bold leading-relaxed text-slate-600">
              {selectedNews.summary || '这条新闻已关联赛事、资料和社区讨论，方便从首页快速进入深度阅读。'}
            </p>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => saveNews(selectedNews)}
                className={`h-12 rounded-2xl border flex items-center justify-center gap-2 text-[11px] font-black active:scale-[0.98] ${isSavedItem(`news-${selectedNews.id}`) ? 'bg-racing-red/5 border-racing-red/10 text-racing-red' : 'bg-white border-slate-100 text-slate-600'}`}
              >
                <Bookmark className="w-4 h-4" />
                {isSavedItem(`news-${selectedNews.id}`) ? '已收藏' : '收藏'}
              </button>
              <button
                onClick={() => openRoute({ view: 'community', kind: 'feedback', id: 'compose' })}
                className="h-12 rounded-2xl bg-white border border-slate-100 text-slate-600 flex items-center justify-center gap-1.5 text-[10px] font-black active:scale-[0.98]"
              >
                <MessageCircle className="w-4 h-4" />
                纠错
              </button>
              <button
                onClick={() => shareNews(selectedNews)}
                className="h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center gap-2 text-[11px] font-black active:scale-[0.98]"
              >
                <Share2 className="w-4 h-4" />
                分享
              </button>
            </div>

            <div className="space-y-3">
              {[
                { title: '为什么重要', text: '新闻会和赛事、车队、车手、设备标签关联，读者能沿着同一条线追踪背景、数据和讨论。' },
                { title: '可继续讨论', text: '用户读完可以在评论区直接交流，也可以进入社区开帖、给车手评分，或者收藏到个人页稍后再看。' },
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
          title="新闻评论"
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
          {MOCK_CAROUSEL.map((item, index) => (
            <motion.div
              key={item.id}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedNews(item)}
              className="relative h-48 min-w-full snap-start rounded-[1.75rem] overflow-hidden group shadow-2xl border border-white/50 cursor-pointer"
              aria-label={item.title}
            >
              <img
                src={item.image}
                className="w-full h-full object-cover scale-105 group-hover:scale-100 transition-transform duration-[3000ms] ease-out"
                alt=""
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/20 to-transparent" />
              <div className="absolute top-5 right-5 text-[10px] font-black text-white/80 tabular-nums">
                {String(index + 1).padStart(2, '0')} / {String(MOCK_CAROUSEL.length).padStart(2, '0')}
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
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.25em]">比赛日</p>
              <p className={`text-[9px] font-black italic tabular-nums ${isLive ? 'text-racing-red' : 'text-slate-500'}`}>
                {isLive ? '当前赛事 LIVE NOW' : '下场赛事 NEXT RACE'}
              </p>
            </div>
          </div>

          <div className={`rounded-full px-3 py-1.5 border ${isLive ? 'bg-racing-red/5 border-racing-red/10' : 'bg-slate-100 border-slate-200'}`}>
            <span className={`text-[9px] font-black italic ${isLive ? 'text-racing-red' : 'text-slate-500'}`}>
              {isLive ? 'LAP 42/53' : '4天12时'}
            </span>
          </div>
        </div>

        <div className="relative z-10 mt-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className="truncate text-[17px] font-display font-black italic text-slate-900 uppercase">{raceHub?.name}</h3>
              <p className="mt-1 flex items-center gap-1.5 text-[10px] font-bold text-slate-400">
                <Map className="w-3 h-3 flex-none" />
                <span className="truncate">{raceHub?.circuit}</span>
              </p>
            </div>

            <button
              onClick={() => {
                setRaceTab(isLive ? 'live' : 'schedule');
                setView('races');
              }}
              className="shrink-0 rounded-full bg-slate-900 px-3.5 py-2.5 text-[10px] font-black text-white shadow-lg active:scale-95"
            >
              {isLive ? '直播' : '赛程'}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-4">
            {isLive ? (
              <>
                <MiniRaceStat label="圈数" value="42 / 53" />
                <MiniRaceStat label="领跑" value="L. Norris" />
                <MiniRaceStat label="差距" value="+1.248s" alert />
              </>
            ) : (
              <>
                <MiniRaceStat label="距离" value="4天12时" />
                <MiniRaceStat label="场次" value="FP1" />
                <MiniRaceStat label="时间" value="周五 19:30" />
              </>
            )}
          </div>

          <div className="mt-3 flex items-center gap-2 text-[10px] font-bold text-slate-400">
            {isLive ? <Activity className="w-3 h-3 text-racing-red" /> : <Clock className="w-3 h-3 text-slate-400" />}
            <span>{isLive ? '当前有比赛，只显示实时赛事信息' : `${raceHub?.date} · 当前无比赛，显示最近一场赛程`}</span>
          </div>
        </div>
      </div>

      {/* 深度资讯列表 */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-black uppercase tracking-[0.1em] text-slate-800">深度头条 News</h3>
          <button
            onClick={() => {
              setRaceTab('news');
              setView('races');
            }}
            className="text-[10px] font-bold text-slate-400"
          >
            更多 <ChevronRight className="w-3 h-3 inline" />
          </button>
        </div>
        
        <div className="space-y-4">
          {MOCK_NEWS.map((item) => (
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
