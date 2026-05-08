import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, ArrowLeft, BarChart3, BellRing, Bookmark, Calendar, Camera, Check, ChevronRight, Clock, Database, Flag, Globe, Map, MessageCircle, Newspaper, PlayCircle, Share2, Star, Ticket, Trophy, Users } from 'lucide-react';
import {
  MOCK_DRIVER_RATINGS,
  MOCK_FOCUS_ENTITIES,
  MOCK_LIVE_UPDATES,
  MOCK_NEWS,
  MOCK_PHOTO_GALLERIES,
  MOCK_RACES,
  MOCK_RACE_SERIES,
  MOCK_RESULT_PACKS,
  MOCK_STANDINGS,
  MOCK_TEAMS,
  MOCK_VIDEO_ITEMS,
} from '../../constants';
import { RaceTab, useApp } from '../../AppContext';
import { NewsItem } from '../../types';
import EntityMark from '../EntityMark';
import CommentThread, { type ThreadCommentSeed } from '../CommentThread';
import { pickNewsText, ui } from '../../i18n';
import {
  AppRaceResultsPayload,
  driverStandingFromApi,
  fetchF1Results,
  raceFromApi,
  teamStandingFromApi,
  useRacingLiveData,
} from '../../services/liveApi';

const years = ['2026', '2025', '2024'];
const shareTargets = ['Facebook', 'X', 'WhatsApp', 'LinkedIn', 'Pinterest', 'Viber'];
const resultTabs = [
  { id: 'race', label: '正赛' },
  { id: 'qualifying', label: '排位' },
  { id: 'sprint', label: '冲刺' },
  { id: 'fastest', label: '最快圈' },
  { id: 'pit', label: '维修站' },
  { id: 'tires', label: '轮胎' },
] as const;

type ResultTab = typeof resultTabs[number]['id'];
type DataSection = 'drivers' | 'teams' | 'ratings' | 'basics';
type NewsMode = 'articles' | 'videos' | 'photos';
type RaceTeamProfile = {
  id: string;
  name: string;
  logo: string;
  base: string;
  drivers: string[];
  championships: number;
  color: string;
  carImage: string;
};
type ResultRow = {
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
};

const getResultRowKey = (row: ResultRow) => `${row.pos}-${row.driver}-${row.team}-${row.time}`;

function buildLiveResultRows(result: AppRaceResultsPayload | null, tab: ResultTab): ResultRow[] {
  if (!result) return [];
  if (tab === 'race') {
    return result.raceRows.map(row => ({
      pos: row.pos,
      driver: row.driver,
      team: row.team,
      laps: row.laps,
      time: row.time,
      avg: row.avg,
      stops: row.stops,
      points: row.points,
      chassis: row.chassis,
      engine: row.engine,
      reason: row.reason,
    }));
  }
  if (tab === 'qualifying') {
    return result.qualifyingRows.map(row => ({
      pos: row.pos,
      driver: row.driver,
      team: row.team,
      laps: 'Q1 / Q2 / Q3',
      time: [row.q1, row.q2, row.q3].filter(Boolean).join(' / ') || '-',
      avg: '-',
      stops: '-',
      points: '-',
      chassis: row.team,
      engine: '-',
      reason: '排位成绩',
    }));
  }
  if (tab === 'pit') {
    return (result.pitStopRows || []).map((row, index) => ({
      pos: String(index + 1),
      driver: String(row.driverId || row.driver_number || 'Driver'),
      team: 'Pit lane',
      laps: String(row.lap || '-'),
      time: String(row.duration || row.time || '-'),
      avg: '-',
      stops: String(row.stop || index + 1),
      points: '-',
      chassis: 'Open timing',
      engine: '-',
      reason: '进站记录',
    }));
  }
  return [];
}

export default function RacesView() {
  const [activeSeries, setActiveSeries] = useState('f1');
  const [selectedYear, setSelectedYear] = useState('2026');
  const [selectedRaceId, setSelectedRaceId] = useState<string | null>(null);
  const [selectedRacePageId, setSelectedRacePageId] = useState<string | null>(null);
  const [selectedNewsId, setSelectedNewsId] = useState<string | null>(null);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [selectedGalleryId, setSelectedGalleryId] = useState<string | null>(null);
  const [selectedResultRowKey, setSelectedResultRowKey] = useState<string | null>(null);
  const [selectedDataEntityId, setSelectedDataEntityId] = useState<string | null>(null);
  const [selectedDataTeamId, setSelectedDataTeamId] = useState<string | null>(null);
  const [activeNewsFilter, setActiveNewsFilter] = useState('全部');
  const [newsMode, setNewsMode] = useState<NewsMode>('articles');
  const [videoFilter, setVideoFilter] = useState('全部');
  const [resultTab, setResultTab] = useState<ResultTab>('race');
  const [standingsMode, setStandingsMode] = useState<'drivers' | 'teams'>('drivers');
  const [liveSort, setLiveSort] = useState<'new' | 'lap'>('new');
  const [activeDataSection, setActiveDataSection] = useState<DataSection>('drivers');
  const [focusNotice, setFocusNotice] = useState('');
  const [remindedRaceIds, setRemindedRaceIds] = useState<string[]>([]);
  const [ratedDrivers, setRatedDrivers] = useState<Record<string, number>>({});
  const [raceToast, setRaceToast] = useState('');
  const [liveResults, setLiveResults] = useState<AppRaceResultsPayload | null>(null);
  const { raceTab: activeTab, setRaceTab: setActiveTab, setMainFocus, toggleSavedItem, isSavedItem, routeIntent, clearRouteIntent, language } = useApp();

  const dataSeason = selectedYear === '2026' ? 'current' : selectedYear;
  const { overview, news: liveNews, loading, error } = useRacingLiveData(dataSeason, 18);
  const liveF1Races = useMemo(() => overview?.races?.map(raceFromApi) || [], [overview]);
  const racePool = activeSeries === 'f1' ? liveF1Races : MOCK_RACES;
  const localizedLiveNews = useMemo(() => liveNews.map(item => pickNewsText(item, language)), [liveNews, language]);
  const allNewsItems = useMemo(() => [...localizedLiveNews, ...MOCK_NEWS.map(item => pickNewsText(item, language))], [localizedLiveNews, language]);
  const liveRace = racePool.find(race => race.status === 'LIVE' && race.seriesId === activeSeries);
  const filteredRaces = racePool.filter(race => race.seriesId === activeSeries);
  const primaryRace = activeTab === 'results'
    ? [...filteredRaces].reverse().find(race => race.status === 'FINISHED') || filteredRaces.find(race => race.status !== 'FINISHED') || filteredRaces[0]
    : filteredRaces.find(race => race.status !== 'FINISHED') || filteredRaces[0];
  const selectedRace = filteredRaces.find(race => race.id === selectedRaceId) || primaryRace;
  const heroRace = liveRace || selectedRace;
  const selectedRacePage = racePool.find(race => race.id === selectedRacePageId);
  const seriesInfo = MOCK_RACE_SERIES.find(series => series.id === activeSeries);
  const seriesEntities = MOCK_FOCUS_ENTITIES.filter(entity => entity.seriesId === activeSeries);
  const activeDrivers = seriesEntities.filter(entity => entity.type === 'DRIVER');
  const activeTeams: RaceTeamProfile[] = activeSeries === 'f1'
    ? MOCK_TEAMS
    : seriesEntities.filter(entity => entity.type === 'TEAM').map(entity => ({
      id: entity.id,
      name: entity.name,
      logo: entity.name.split(' ').map(part => part[0]).join('').slice(0, 3).toUpperCase(),
      base: entity.headquarters || '资料整理中',
      drivers: [],
      championships: entity.championships,
      color: entity.color,
      carImage: entity.image,
    }));

  const seriesNews = useMemo(() => {
    if (activeSeries === 'f1' && localizedLiveNews.length) return localizedLiveNews;
    if (activeSeries === 'f1') return [];
    const seriesTag = activeSeries.toUpperCase();
    return MOCK_NEWS.filter(news => news.tags.some(tag => tag.toUpperCase() === seriesTag)).map(item => pickNewsText(item, language));
  }, [activeSeries, localizedLiveNews, language]);

  const newsFilters = ['全部', ...Array.from(new Set(seriesNews.map(news => news.category || '快讯')))];
  const visibleNews = activeNewsFilter === '全部' ? seriesNews : seriesNews.filter(news => (news.category || '快讯') === activeNewsFilter);
  const selectedNews = allNewsItems.find(news => news.id === selectedNewsId);
  const relatedNews = allNewsItems.filter(news => news.id !== selectedNews?.id && news.tags.some(tag => selectedNews?.tags.includes(tag))).slice(0, 2);
  const videos = MOCK_VIDEO_ITEMS.filter(item => item.seriesId === activeSeries || activeSeries === 'f1');
  const galleries = MOCK_PHOTO_GALLERIES.filter(item => item.seriesId === activeSeries || activeSeries === 'f1');
  const selectedVideo = videos.find(video => video.id === selectedVideoId);
  const selectedGallery = galleries.find(gallery => gallery.id === selectedGalleryId);
  const videoFilters = ['全部', 'Driver', 'Team', 'Event', 'Location', 'Date'];
  const resultPack = MOCK_RESULT_PACKS.find(pack => pack.raceId === selectedRace?.id) || MOCK_RESULT_PACKS.find(pack => pack.raceId === 'f1-italy');
  const liveResultRows = useMemo(() => buildLiveResultRows(liveResults, resultTab), [liveResults, resultTab]);
  const resultRows = liveResultRows.length ? liveResultRows : (activeSeries === 'f1' && liveResults ? [] : (resultPack?.tabs[resultTab] || []) as ResultRow[]);
  const displayedResultRows = resultRows.length ? resultRows : [{
    pos: '-',
    driver: '暂无此项结果',
    team: seriesInfo?.name || activeSeries,
    laps: '-',
    time: '-',
    avg: '-',
    stops: '-',
    points: '-',
    chassis: '-',
    engine: '-',
    reason: '等待数据'
  }];
  const selectedResultRow = selectedResultRowKey ? displayedResultRows.find(row => getResultRowKey(row) === selectedResultRowKey) : null;
  const selectedDataEntity = selectedDataEntityId ? MOCK_FOCUS_ENTITIES.find(entity => entity.id === selectedDataEntityId) : null;
  const selectedDataTeam = selectedDataTeamId ? activeTeams.find(team => team.id === selectedDataTeamId) : null;
  const liveUpdates = useMemo(() => {
    const openRaceControl = activeSeries === 'f1' && overview?.live?.raceControl?.length
      ? overview.live.raceControl.map((item, index) => ({
        id: `openf1-race-control-${index}`,
        seriesId: 'f1',
        lap: item.lap_number ? `L${item.lap_number}` : 'RC',
        time: String(item.date || item.time || '').replace('T', ' ').slice(0, 16),
        type: String(item.category || item.flag || 'Race Control'),
        text: String(item.message || item.scope || 'OpenF1 Race Control update'),
      }))
      : [];
    const updates = openRaceControl.length ? openRaceControl : (activeSeries === 'f1' ? [] : MOCK_LIVE_UPDATES.filter(update => update.seriesId === activeSeries || activeSeries === 'f1'));
    return updates.slice().sort((a, b) => liveSort === 'new' ? b.time.localeCompare(a.time) : b.lap.localeCompare(a.lap));
  }, [activeSeries, liveSort, overview]);
  const ratings = MOCK_DRIVER_RATINGS.filter(rating => rating.seriesId === activeSeries || activeSeries === 'f1');
  const driverStandingRows = activeSeries === 'f1'
    ? (overview?.driverStandings?.length ? overview.driverStandings.map(driverStandingFromApi) : [])
    : activeDrivers.map((driver, index) => ({
      position: index + 1,
      driver: driver.name,
      team: activeTeams[0]?.name || seriesInfo?.name || activeSeries,
      points: 120 - index * 14,
      trend: index === 0 ? 'up' : 'steady' as const
    }));
  const teamStandingRows = activeSeries === 'f1' && overview?.constructorStandings?.length
    ? overview.constructorStandings.map(teamStandingFromApi)
    : activeSeries === 'f1'
      ? []
      : activeTeams.map((team, index) => ({ position: index + 1, team: team.name, points: 420 - index * 38 }));

  useEffect(() => {
    const round = selectedRace?.round;
    if (activeSeries !== 'f1' || !round) {
      setLiveResults(null);
      return;
    }

    const controller = new AbortController();
    fetchF1Results(dataSeason, round, controller.signal)
      .then(setLiveResults)
      .catch(() => {
        if (!controller.signal.aborted) setLiveResults(null);
      });

    return () => controller.abort();
  }, [activeSeries, dataSeason, selectedRace?.round]);

  useEffect(() => {
    if (routeIntent?.view !== 'races') return;
    if (routeIntent.tab) setActiveTab(routeIntent.tab);

    if (routeIntent.kind === 'news') {
      const target = allNewsItems.find(news => news.id === routeIntent.id);
      if (target) {
        const matchingSeries = MOCK_RACE_SERIES.find(series => target.tags.some(tag => tag.toLowerCase() === series.id.toLowerCase()));
        if (matchingSeries) setActiveSeries(matchingSeries.id);
        setNewsMode('articles');
        setSelectedNewsId(target.id);
        setSelectedVideoId(null);
        setSelectedGalleryId(null);
        setSelectedRacePageId(null);
        setSelectedResultRowKey(null);
        setSelectedDataEntityId(null);
        setSelectedDataTeamId(null);
      }
    }

    if (routeIntent.kind === 'race') {
      const target = racePool.find(race => race.id === routeIntent.id);
      if (target) {
        setActiveSeries(target.seriesId);
        setActiveTab(routeIntent.tab || 'schedule');
        setSelectedRaceId(target.id);
        setSelectedRacePageId(target.id);
        setSelectedNewsId(null);
        setSelectedVideoId(null);
        setSelectedGalleryId(null);
        setSelectedResultRowKey(null);
        setSelectedDataEntityId(null);
        setSelectedDataTeamId(null);
      }
    }

    clearRouteIntent();
  }, [routeIntent, clearRouteIntent, setActiveTab, allNewsItems, racePool]);

  const switchSeries = (seriesId: string) => {
    setActiveSeries(seriesId);
    setSelectedRaceId(null);
    setSelectedRacePageId(null);
    setSelectedNewsId(null);
    setSelectedVideoId(null);
    setSelectedGalleryId(null);
    setSelectedResultRowKey(null);
    setSelectedDataEntityId(null);
    setSelectedDataTeamId(null);
    setActiveNewsFilter('全部');
    setNewsMode('articles');
    setResultTab('race');
    setActiveDataSection('drivers');
  };

  const setFocusEntity = (entityName: string, type: 'TEAM' | 'DRIVER') => {
    const sourceNameLower = entityName.toLowerCase();
    const target = MOCK_FOCUS_ENTITIES.find(entity => {
      const entityNameLower = entity.name.toLowerCase();
      return entity.seriesId === activeSeries &&
        entity.type === type &&
        (entityNameLower.includes(sourceNameLower) || sourceNameLower.includes(entityNameLower) || entityNameLower.split(' ').some(part => part.length > 2 && sourceNameLower.includes(part)));
    });

    if (!target) return;
    setMainFocus(target);
    setFocusNotice(`${target.name} 已设为主关注`);
  };

  const showRaceToast = (message: string) => {
    setRaceToast(message);
    window.setTimeout(() => setRaceToast(''), 1500);
  };

  const toggleRaceReminder = (raceId: string) => {
    setRemindedRaceIds(previous => previous.includes(raceId) ? previous.filter(id => id !== raceId) : [...previous, raceId]);
    showRaceToast(remindedRaceIds.includes(raceId) ? '赛事提醒已取消' : '赛事提醒已加入');
  };

  const saveRace = (raceId: string, title: string, meta: string) => {
    toggleSavedItem({
      id: `race-${raceId}`,
      title,
      type: 'race',
      meta
    });
  };

  const shareRaceText = (text: string) => {
    void navigator.clipboard?.writeText(`INTAKE RACING · ${text}`);
    showRaceToast('分享内容已准备好');
  };

  const raceToastNode = raceToast && (
    <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-slate-900 text-white shadow-xl">
      <Check className="w-4 h-4 text-green-400" />
      <span className="text-[11px] font-black tracking-wide">{raceToast}</span>
    </motion.div>
  );
  const latestWeather = overview?.live?.weather?.[0];
  const environmentValue = latestWeather
    ? `赛道 ${latestWeather.track_temperature ?? '-'}°C · 气温 ${latestWeather.air_temperature ?? '-'}°C`
    : '等待 OpenF1 天气快照';
  const liveProgressValue = liveRace?.currentSession
    ? `${liveRace.currentSession.name} · ${liveRace.currentSession.localTime || liveRace.currentSession.time}`
    : overview?.latestSession
      ? `${String(overview.latestSession.session_name || '最近场次')} · OpenF1 latest`
      : '暂无当前直播';

  if (selectedNews) {
    return (
      <div className="space-y-5 pb-12">
        {raceToastNode}
        <ArticleDetail
          news={selectedNews}
          related={relatedNews}
          onBack={() => setSelectedNewsId(null)}
          onShare={shareRaceText}
          onOpenRelated={setSelectedNewsId}
        />
      </div>
    );
  }

  if (selectedVideo) {
    return (
      <div className="space-y-5 pb-12">
        <VideoDetail video={selectedVideo} onBack={() => setSelectedVideoId(null)} />
      </div>
    );
  }

  if (selectedGallery) {
    return (
      <div className="space-y-5 pb-12">
        <GalleryDetail gallery={selectedGallery} onBack={() => setSelectedGalleryId(null)} />
      </div>
    );
  }

  if (selectedRacePage) {
    return (
      <div className="space-y-5 pb-12">
        {raceToastNode}
        <RaceEventDetail
          race={selectedRacePage}
          isReminded={remindedRaceIds.includes(selectedRacePage.id)}
          isSaved={isSavedItem(`race-${selectedRacePage.id}`)}
          onBack={() => setSelectedRacePageId(null)}
          onReminder={() => toggleRaceReminder(selectedRacePage.id)}
          onSave={() => saveRace(selectedRacePage.id, selectedRacePage.name, `${selectedRacePage.circuit} · ${selectedRacePage.date}`)}
          onShare={() => shareRaceText(`${selectedRacePage.name} ${selectedRacePage.date} ${selectedRacePage.circuit}`)}
          onOpenResults={() => {
            setSelectedRaceId(selectedRacePage.id);
            setSelectedRacePageId(null);
            setActiveTab('results');
          }}
        />
      </div>
    );
  }

  if (selectedResultRow) {
    return (
      <div className="space-y-5 pb-12">
        {raceToastNode}
        <ResultDetail
          row={selectedResultRow}
          raceName={selectedRace?.name || '比赛结果'}
          resultLabel={resultTabs.find(tab => tab.id === resultTab)?.label || '结果'}
          onBack={() => setSelectedResultRowKey(null)}
          onShare={() => shareRaceText(`${selectedRace?.name || '比赛结果'} ${selectedResultRow.driver} ${selectedResultRow.time}`)}
        />
      </div>
    );
  }

  if (selectedDataEntity) {
    return (
      <div className="space-y-5 pb-12">
        {raceToastNode}
        <EntityDataDetail
          entity={selectedDataEntity}
          onBack={() => setSelectedDataEntityId(null)}
          onFocus={() => {
            setFocusEntity(selectedDataEntity.name, selectedDataEntity.type);
            showRaceToast(`${selectedDataEntity.name} 已设为主关注`);
          }}
        />
      </div>
    );
  }

  if (selectedDataTeam) {
    return (
      <div className="space-y-5 pb-12">
        {raceToastNode}
        <TeamDataDetail
          team={selectedDataTeam}
          onBack={() => setSelectedDataTeamId(null)}
          onFocus={() => {
            setFocusEntity(selectedDataTeam.name, 'TEAM');
            showRaceToast(`${selectedDataTeam.name} 已设为主关注`);
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="-mx-4 px-4 py-3 bg-white border-b border-slate-100 sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-2xl shadow-inner max-w-full overflow-x-auto no-scrollbar">
          {MOCK_RACE_SERIES.map(series => {
            const isActive = activeSeries === series.id;
            return (
              <button
                type="button"
                key={series.id}
                onClick={() => switchSeries(series.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-[1.15rem] text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${isActive ? 'bg-white text-slate-900 shadow-premium' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <span className={`w-5 h-5 rounded-lg flex items-center justify-center text-[9px] italic ${isActive ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-400'}`}>
                  {series.logo}
                </span>
                <span>{series.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {liveRace ? (
        <div className="relative glass-morphism rounded-[1.75rem] overflow-hidden border border-white/80 p-4 flex flex-col gap-3 shadow-premium">
          <div className="absolute top-0 right-0 w-40 h-40 bg-racing-red/5 blur-3xl rounded-full" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[9px] font-bold text-racing-red uppercase tracking-[0.22em] bg-racing-red/10 px-3 py-1 rounded-full border border-racing-red/20 shadow-sm">{liveRace ? '直播中心 Live' : '赛事中心 Race Hub'}</span>
              <span className="text-[9px] font-bold text-green-700 uppercase tracking-widest bg-green-50 px-2.5 py-1 rounded-full border border-green-100">{liveRace ? '已连接' : loading ? '同步中' : '无直播'}</span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 uppercase italic leading-tight">{heroRace?.name || '正在同步赛事数据'}</h2>
            <p className="text-[11px] font-medium text-slate-400 flex items-center gap-1.5 mt-2 uppercase tracking-wide">
              <Map className="w-3 h-3" /> {heroRace?.circuit || (error ? '数据源暂不可用' : 'Jolpica-F1 / OpenF1')}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 relative z-10">
            <InfoTile label="环境" value={environmentValue} icon={Clock} />
            <InfoTile label="进度" value={liveProgressValue} icon={Activity} />
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('live')}
            className="relative z-10 bg-slate-900 text-white rounded-2xl px-4 py-3 flex items-center justify-between active:scale-[0.98] transition-all"
          >
            <div className="text-left">
              <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Live Text</p>
              <p className="text-[12px] font-black italic">逐圈文字更新、进站、调查、无线电</p>
            </div>
            <Activity className="w-5 h-5 text-racing-red" />
          </button>
        </div>
      ) : (
        <div className="relative h-40 bg-gradient-to-br from-slate-800 to-slate-900 rounded-[1.75rem] p-5 border border-white/10 shadow-xl flex flex-col justify-end overflow-hidden">
          <div className="absolute top-6 left-6 flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-slate-400 rounded-full" />
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">No Live Sessions</span>
          </div>
          <p className="text-[10px] font-black text-racing-red uppercase tracking-[0.3em] mb-2">{primaryRace?.countdown || `${activeSeries} Series Info`}</p>
          <h2 className="text-xl font-bold text-white">{primaryRace?.name || seriesInfo?.name}</h2>
          <p className="text-xs text-white/60 mt-1 max-w-[260px] leading-relaxed">
            {primaryRace ? `${primaryRace.circuit} · ${primaryRace.localTime || primaryRace.date}` : seriesInfo?.description}
          </p>
          <Globe className="absolute right-[-10%] top-[-10%] w-48 h-48 text-white/5 pointer-events-none" />
        </div>
      )}

      <div className="flex gap-1 p-1 bg-slate-200/50 rounded-2xl border border-slate-200 shadow-sm overflow-x-auto no-scrollbar">
        {[
          { id: 'news', label: '动态', icon: Newspaper },
          { id: 'schedule', label: '赛程', icon: Calendar },
          { id: 'results', label: '结果', icon: Trophy },
          { id: 'standings', label: '积分', icon: BarChart3 },
          { id: 'live', label: '直播', icon: MessageCircle },
          { id: 'data', label: '资料', icon: Database },
        ].map(tab => (
          <button
            type="button"
            key={tab.id}
            onClick={() => setActiveTab(tab.id as RaceTab)}
            className={`flex-1 min-w-[52px] py-2.5 rounded-xl text-[10px] font-bold transition-all flex items-center justify-center gap-1 ${activeTab === tab.id ? 'bg-white text-racing-red shadow-sm' : 'text-slate-500'}`}
          >
            <tab.icon className="w-3.5 h-3.5" /> {tab.label}
          </button>
        ))}
      </div>

      {focusNotice && (
        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between px-4 py-3 rounded-2xl bg-racing-red/5 border border-racing-red/10">
          <span className="text-[11px] font-black text-racing-red tracking-wide">{focusNotice}</span>
          <button onClick={() => setFocusNotice('')} className="text-[10px] font-bold text-slate-400">知道了</button>
        </motion.div>
      )}

      {raceToastNode}

      <AnimatePresence mode="wait">
        <motion.div key={activeTab + activeSeries} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
          {activeTab === 'news' && (
            <section className="space-y-5">
              <>
                  <Segmented
                    value={newsMode}
                    items={[
                      { id: 'articles', label: '新闻/深度' },
                      { id: 'videos', label: '视频' },
                      { id: 'photos', label: '图片库' },
                    ]}
                    onChange={value => {
                      setNewsMode(value as NewsMode);
                      setSelectedNewsId(null);
                      setSelectedVideoId(null);
                      setSelectedGalleryId(null);
                    }}
                  />

                  {newsMode === 'articles' && (
                    <div className="space-y-4">
                      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
                        {newsFilters.map(filter => (
                          <button key={filter} onClick={() => setActiveNewsFilter(filter)} className={`px-4 py-2 rounded-full text-[10px] font-black whitespace-nowrap border transition-all ${activeNewsFilter === filter ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-500 border-slate-200'}`}>
                            {filter}
                          </button>
                        ))}
                      </div>
                      {visibleNews.length ? visibleNews.map(news => (
                        <button key={news.id} onClick={() => setSelectedNewsId(news.id)} className="w-full flex gap-4 group glass-morphism rounded-2xl p-3 border border-white/80 text-left active:scale-[0.99] transition-all">
                          <div className="w-24 h-16 rounded-xl overflow-hidden flex-none">
                            <img src={news.image} className="w-full h-full object-cover" alt="" />
                          </div>
                          <div className="flex flex-col justify-between min-w-0">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-[8px] font-black text-racing-red uppercase">{news.category || '快讯'}</span>
                                <span className="text-[8px] text-slate-400 font-bold">{news.time}</span>
                              </div>
                              <h4 className="text-xs font-bold line-clamp-2 leading-snug text-slate-900">{news.title}</h4>
                              {news.summary && <p className="text-[9px] text-slate-500 line-clamp-1 mt-1">{news.summary}</p>}
                            </div>
                            <p className="text-[9px] text-gray-500 font-bold uppercase">{news.source}</p>
                          </div>
                        </button>
                      )) : (
                        <SyncState
                          title={loading ? '正在同步 Motorsport 最新动态' : '暂无可显示动态'}
                          text={error || 'F1 新闻会从 Motorsport RSS 独立同步，接口返回后这里会直接显示新闻、深度分析和采访内容。'}
                        />
                      )}
                    </div>
                  )}

                  {newsMode === 'videos' && (
                    <div className="space-y-4">
                      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
                        {videoFilters.map(filter => (
                          <button key={filter} onClick={() => setVideoFilter(filter)} className={`px-4 py-2 rounded-full text-[10px] font-black whitespace-nowrap border ${videoFilter === filter ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-500 border-slate-200'}`}>
                            {filter}
                          </button>
                        ))}
                      </div>
                      {videos.map(video => (
                        <button
                          key={video.id}
                          type="button"
                          onClick={() => setSelectedVideoId(video.id)}
                          className="w-full glass-morphism rounded-2xl p-4 border border-white/80 flex gap-4 text-left active:scale-[0.99] transition-all"
                        >
                          <div className="w-24 h-16 rounded-xl bg-slate-900 flex items-center justify-center flex-none">
                            <PlayCircle className="w-7 h-7 text-white" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-[8px] font-black text-racing-red">{video.type}</span>
                              <span className="text-[8px] font-bold text-slate-400">{video.duration}</span>
                            </div>
                            <h4 className="text-xs font-black text-slate-900 line-clamp-2">{video.title}</h4>
                            <p className="text-[9px] text-slate-500 mt-1 line-clamp-1">{video.driver} · {video.team} · {video.event}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {newsMode === 'photos' && (
                    <div className="space-y-4">
                      {galleries.map(gallery => (
                        <button
                          key={gallery.id}
                          type="button"
                          onClick={() => setSelectedGalleryId(gallery.id)}
                          className="w-full text-left glass-morphism rounded-3xl overflow-hidden border border-white/80 active:scale-[0.99] transition-all"
                        >
                          <div className="h-36 relative">
                            <img src={gallery.cover} className="w-full h-full object-cover" alt="" />
                            <div className="absolute top-3 right-3 bg-slate-950/70 text-white text-[9px] font-black px-2 py-1 rounded-full">{gallery.count} 张</div>
                          </div>
                          <div className="p-4">
                            <h4 className="text-sm font-black text-slate-900">{gallery.title}</h4>
                            <p className="text-[10px] text-slate-500 font-bold mt-1">{gallery.event} · {gallery.date}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </>
            </section>
          )}

          {activeTab === 'schedule' && (
            <section className="space-y-5">
              <HeaderWithYears series={seriesInfo?.name || activeSeries} label="Schedule" selectedYear={selectedYear} onYear={setSelectedYear} />
              <div className="space-y-4">
                {filteredRaces.length ? filteredRaces.map(race => (
                  <button
                    key={race.id}
                    onClick={() => setSelectedRacePageId(race.id)}
                    className="w-full glass-morphism rounded-2xl border border-black/5 overflow-hidden p-4 flex items-center gap-4 active:scale-[0.99] transition-all text-left"
                  >
                    <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex flex-col items-center justify-center">
                      <span className="text-[9px] font-bold text-slate-500 uppercase leading-none">{(race.localTime || race.date).split(' ')[0] || 'TBC'}</span>
                      <span className="text-base font-bold leading-none mt-1 text-slate-900">{(race.localTime || race.date).split(' ')[1] || `R${race.round || '-'}`}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-slate-900 truncate">{race.name}</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-1"><Map className="w-3 h-3" /> {race.circuit}</p>
                      <p className="text-[9px] font-black text-racing-red mt-1">{race.status === 'LIVE' ? 'LIVE NOW' : race.status}</p>
                    </div>
                    <div className="flex items-center gap-2 text-slate-300">
                      <Ticket className="w-4 h-4" />
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </button>
                )) : (
                  <SyncState
                    title={loading ? '正在同步 2026 赛程' : '赛程暂不可用'}
                    text={error || 'F1 赛程会从 Jolpica-F1 拉取当前赛季，返回后将显示所有分站、赛道和本地时间。'}
                  />
                )}
              </div>
            </section>
          )}

          {activeTab === 'results' && (
            <section className="space-y-5">
              <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
                {filteredRaces.map(race => (
                  <button
                    key={race.id}
                    onClick={() => {
                      setSelectedRaceId(race.id);
                      setSelectedResultRowKey(null);
                    }}
                    className={`px-4 py-2 rounded-full text-[10px] font-black whitespace-nowrap border ${selectedRace?.id === race.id ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-500 border-slate-200'}`}
                  >
                    {race.name.replace('2024 ', '')}
                  </button>
                ))}
              </div>
              <Segmented
                value={resultTab}
                items={resultTabs.map(tab => ({ id: tab.id, label: tab.label }))}
                onChange={value => {
                  setResultTab(value as ResultTab);
                  setSelectedResultRowKey(null);
                }}
              />
              <div className="glass-morphism rounded-3xl p-4 border border-white/80 overflow-hidden">
                <div className="flex items-center justify-between mb-4 px-1">
                  <h3 className="text-xs font-black text-slate-900">{selectedRace?.name || '比赛结果'}</h3>
                  <span className="text-[9px] font-black text-slate-400">{resultTabs.find(tab => tab.id === resultTab)?.label}</span>
                </div>
                <div className="space-y-2">
                  {displayedResultRows.map(row => (
                    <button
                      type="button"
                      key={getResultRowKey(row)}
                      onClick={() => setSelectedResultRowKey(getResultRowKey(row))}
                      className="w-full text-left rounded-2xl bg-white border border-slate-100 p-3 active:scale-[0.99] transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 text-center text-sm font-black italic text-racing-red">{row.pos}</span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[12px] font-black text-slate-900 truncate">{row.driver}</p>
                          <p className="text-[9px] font-bold text-slate-400 truncate">{row.team} · {row.chassis} / {row.engine}</p>
                        </div>
                        <span className="text-[11px] font-black mono-data text-slate-900">{row.time}</span>
                      </div>
                      <div className="grid grid-cols-4 gap-2 mt-3 text-center">
                        <MiniStat label="圈数" value={row.laps} />
                        <MiniStat label="均速" value={row.avg} />
                        <MiniStat label="进站" value={row.stops} />
                        <MiniStat label="积分" value={row.points} />
                      </div>
                      {row.reason && <p className="text-[9px] font-bold text-slate-400 mt-2">备注：{row.reason}</p>}
                    </button>
                  ))}
                </div>
              </div>
            </section>
          )}

          {activeTab === 'standings' && (
            <section className="space-y-5">
              <HeaderWithYears series={seriesInfo?.name || activeSeries} label="Standings" selectedYear={selectedYear} onYear={setSelectedYear} />
              <Segmented value={standingsMode} items={[{ id: 'drivers', label: 'Drivers' }, { id: 'teams', label: 'Teams' }]} onChange={value => setStandingsMode(value as 'drivers' | 'teams')} />
              <div className="space-y-3">
                {standingsMode === 'drivers'
                  ? (driverStandingRows.length ? driverStandingRows.map(entry => (
                    <StandingRow key={entry.driver} position={entry.position} name={entry.driver} meta={entry.team} points={entry.points} onFocus={() => setFocusEntity(entry.driver, 'DRIVER')} />
                  )) : (
                    <SyncState title={loading ? '正在同步车手积分榜' : '车手积分榜暂不可用'} text={error || 'F1 车手积分榜会从 Jolpica-F1 当前赛季接口同步。'} />
                  ))
                  : (teamStandingRows.length ? teamStandingRows.map(team => (
                    <StandingRow key={team.team} position={team.position} name={team.team} meta="Constructor standings" points={team.points} onFocus={() => setFocusEntity(team.team, 'TEAM')} />
                  )) : (
                    <SyncState title={loading ? '正在同步车队积分榜' : '车队积分榜暂不可用'} text={error || 'F1 车队积分榜会从 Jolpica-F1 当前赛季接口同步。'} />
                  ))}
              </div>
              <div className="glass-morphism rounded-2xl p-4 border border-white/80">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">历史赛季入口</p>
                <div className="flex gap-2">
                  {years.map(year => (
                    <button key={year} onClick={() => setSelectedYear(year)} className="flex-1 rounded-xl bg-white border border-slate-100 py-2 text-[10px] font-black text-slate-600">{year}</button>
                  ))}
                </div>
              </div>
            </section>
          )}

          {activeTab === 'live' && (
            <section className="space-y-5">
              <div className="glass-morphism rounded-3xl p-5 border border-white/80">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Live Standings</h3>
                  <Activity className="w-4 h-4 text-racing-red" />
                </div>
                <div className="space-y-2">
                  {driverStandingRows.length ? driverStandingRows.slice(0, 3).map(entry => (
                    <div key={entry.driver} className="flex items-center justify-between rounded-xl bg-white border border-slate-100 px-3 py-2">
                      <p className="text-[11px] font-black text-slate-900">P{entry.position} {entry.driver}</p>
                      <span className="text-[9px] font-black text-slate-400">{entry.team}</span>
                    </div>
                  )) : (
                    <SyncState title={loading ? '正在同步实时积分' : '实时积分暂不可用'} text={error || '无比赛时会显示最近同步的当前赛季前三名；比赛中可叠加 OpenF1 事件。'} compact />
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between px-1">
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Live Text</h3>
                <button onClick={() => setLiveSort(liveSort === 'new' ? 'lap' : 'new')} className="text-[10px] font-black text-racing-red">{liveSort === 'new' ? '按圈数' : '按时间'}</button>
              </div>
              <div className="space-y-3">
                {liveUpdates.length ? liveUpdates.map(update => (
                  <div key={update.id} className="glass-morphism rounded-2xl p-4 border border-white/80">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-black text-racing-red">{update.lap}</span>
                        <span className="text-[9px] font-black text-slate-400">{update.time}</span>
                        <span className="text-[8px] font-black bg-slate-900 text-white px-2 py-0.5 rounded-full">{update.type}</span>
                      </div>
                      <button onClick={() => shareRaceText(`${update.lap} ${update.type}: ${update.text}`)} className="w-8 h-8 rounded-full bg-white border border-slate-100 flex items-center justify-center active:scale-95">
                        <Share2 className="w-3.5 h-3.5 text-slate-400" />
                      </button>
                    </div>
                    <p className="text-[12px] leading-relaxed font-medium text-slate-700">{update.text}</p>
                  </div>
                )) : (
                  <SyncState title={loading ? '正在同步 OpenF1 事件' : '当前没有实时文字事件'} text={error || '非比赛时间不会伪造 Live Text；比赛中会显示 Race Control、事故、进站和赛会调查等事件。'} />
                )}
              </div>
            </section>
          )}

          {activeTab === 'data' && (
            <section className="space-y-5">
              <Segmented value={activeDataSection} items={[{ id: 'drivers', label: '车手' }, { id: 'teams', label: '车队' }, { id: 'ratings', label: '评分' }, { id: 'basics', label: '百科' }]} onChange={value => setActiveDataSection(value as DataSection)} />
              {activeDataSection === 'drivers' && (
                <div className="space-y-3">
                  {(activeDrivers.length ? activeDrivers : MOCK_FOCUS_ENTITIES.filter(entity => entity.type === 'DRIVER').slice(0, 4)).map(driver => (
                    <div key={driver.id} className="glass-morphism rounded-2xl p-4 border border-white/80 flex items-center gap-4">
                      <EntityMark entity={driver} size="md" />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-black text-slate-900">{driver.name}</h4>
                        <p className="text-[9px] text-slate-500 mt-0.5">国籍 {driver.nationality || '待补'} · 生日 {driver.dob || '待补'}</p>
                      </div>
                      <div className="flex flex-col gap-2 flex-none">
                        <button onClick={() => setSelectedDataEntityId(driver.id)} className="px-2 py-1 rounded-lg bg-slate-900 text-[8px] font-black text-white">资料</button>
                        <button onClick={() => setFocusEntity(driver.name, 'DRIVER')} className="px-2 py-1 rounded-lg bg-racing-red/5 text-[8px] font-black text-racing-red">关注</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {activeDataSection === 'teams' && (
                <div className="space-y-3">
                  {(activeTeams.length ? activeTeams : MOCK_TEAMS).map(team => (
                    <div key={team.id} className="glass-morphism rounded-2xl p-4 border border-white/80 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-xs shadow-inner" style={{ backgroundColor: team.color + '15', color: team.color, border: `1px solid ${team.color}20` }}>{team.logo}</div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-black text-slate-900">{team.name}</h4>
                        <p className="text-[9px] text-slate-500 mt-0.5">{team.base} · {team.drivers.length ? team.drivers.join(' / ') : '阵容待补充'}</p>
                      </div>
                      <div className="flex flex-col gap-2 flex-none">
                        <button onClick={() => setSelectedDataTeamId(team.id)} className="px-2 py-1 rounded-lg bg-slate-900 text-[8px] font-black text-white">资料</button>
                        <button onClick={() => setFocusEntity(team.name, 'TEAM')} className="px-2 py-1 rounded-lg bg-racing-red/5 text-[8px] font-black text-racing-red">关注</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {activeDataSection === 'ratings' && (
                <div className="space-y-3">
                  {ratings.map(rating => {
                    const ratingKey = `${rating.seriesId}-${rating.driver}`;
                    const myScore = ratedDrivers[ratingKey];

                    return (
                      <div key={ratingKey} className="glass-morphism rounded-2xl p-4 border border-white/80 space-y-3">
                        <div className="flex items-center gap-4">
                          <span className="w-8 text-center text-lg font-black italic text-racing-red">{rating.rank}</span>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-black text-slate-900">{rating.driver}</h4>
                            <p className="text-[9px] text-slate-500 mt-0.5">{rating.team} · {rating.votes + (myScore ? 1 : 0)} 人评分</p>
                          </div>
                          <div className="flex items-center gap-1 text-racing-red">
                            <Star className="w-4 h-4 fill-racing-red/20" />
                            <span className="text-sm font-black mono-data">{myScore ? ((rating.readerScore + myScore) / 2).toFixed(1) : rating.readerScore}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {[7, 8, 9, 10].map(score => (
                            <button
                              key={score}
                              onClick={() => {
                                setRatedDrivers(previous => ({ ...previous, [ratingKey]: score }));
                                showRaceToast(`${rating.driver} 已评分 ${score}`);
                              }}
                              className={`flex-1 rounded-xl py-2 text-[10px] font-black border ${myScore === score ? 'bg-racing-red text-white border-racing-red shadow-sm' : 'bg-white text-slate-500 border-slate-100'}`}
                            >
                              {score}
                            </button>
                          ))}
                        </div>
                        {myScore && <p className="text-[9px] font-bold text-racing-red px-1">我的评分：{myScore} · 已计入本站读者评分</p>}
                      </div>
                    );
                  })}
                </div>
              )}
              {activeDataSection === 'basics' && (
                <div className="space-y-4">
                  <div className="glass-morphism rounded-3xl overflow-hidden border border-black/5 bg-white/50">
                    <div className="h-36 bg-slate-200 relative">
                      <img src="https://images.unsplash.com/photo-1547915707-146aa238805f?auto=format&fit=crop&q=80&w=600" className="w-full h-full object-cover opacity-40 mix-blend-multiply" alt="" />
                      <div className="absolute inset-0 flex items-center justify-center p-8"><Map className="w-full h-full text-slate-400/20 stroke-[1]" /></div>
                    </div>
                    <div className="p-6 grid grid-cols-2 gap-y-6 gap-x-8">
                      <MiniStat label="赛道长度" value={primaryRace?.trackDetail?.length || '待补'} />
                      <MiniStat label="弯角 / 赛段" value={`${primaryRace?.trackDetail?.turns || '-'} `} />
                      <MiniStat label="比赛圈数" value={primaryRace?.trackDetail?.laps ? `${primaryRace.trackDetail.laps}` : '计时制'} />
                      <MiniStat label="圈速纪录" value={primaryRace?.trackDetail?.record.time || '待补'} />
                    </div>
                  </div>
                  {[
                    { title: '规则入口', text: '赛制、排位、冲刺赛、积分、黄旗、安全车和处罚解释。' },
                    { title: '车手/车队历史年份', text: '资料区按年份整理车号、阵容、赛车型号和国籍。' },
                    { title: '数据维度', text: '结果页覆盖最快圈、进站、轮胎历史、底盘/引擎和退赛原因。' },
                  ].map(item => (
                    <div key={item.title} className="glass-morphism rounded-2xl p-4 border border-white/80">
                      <h4 className="text-xs font-black text-slate-900">{item.title}</h4>
                      <p className="text-[11px] text-slate-500 leading-relaxed mt-1">{item.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function InfoTile({ label, value, icon: Icon }: { label: string; value: string; icon: React.ElementType }) {
  return (
    <div className="bg-slate-50/50 backdrop-blur-md rounded-2xl p-3 border border-slate-200">
      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-2">{label}</p>
      <div className="flex items-center gap-2">
        <Icon className="w-3.5 h-3.5 text-blue-500" />
        <span className="text-[10px] font-bold text-slate-900 mono-data leading-snug">{value}</span>
      </div>
    </div>
  );
}

function SyncState({ title, text, compact = false }: { title: string; text: string; compact?: boolean }) {
  return (
    <div className={`rounded-2xl bg-white border border-slate-100 ${compact ? 'p-3' : 'p-4'} text-left`}>
      <div className="flex items-center gap-2">
        <Database className="w-4 h-4 text-racing-red" />
        <p className="text-[11px] font-black text-slate-900">{title}</p>
      </div>
      <p className="mt-2 text-[10px] font-bold text-slate-500 leading-relaxed">{text}</p>
    </div>
  );
}

function Segmented({ value, items, onChange }: { value: string; items: Array<{ id: string; label: string }>; onChange: (value: string) => void }) {
  return (
    <div className="flex p-1 bg-slate-200/50 rounded-2xl border border-slate-200 shadow-sm overflow-x-auto no-scrollbar">
      {items.map(item => (
        <button key={item.id} onClick={() => onChange(item.id)} className={`flex-1 min-w-[76px] py-2.5 rounded-xl text-[11px] font-black transition-all ${value === item.id ? 'bg-white text-racing-red shadow-sm' : 'text-slate-500'}`}>
          {item.label}
        </button>
      ))}
    </div>
  );
}

function HeaderWithYears({ series, label, selectedYear, onYear }: { series: string; label: string; selectedYear: string; onYear: (year: string) => void }) {
  return (
    <div className="glass-morphism rounded-2xl p-4 border border-white/80">
      <div className="flex items-center justify-between mb-3">
        <div className="min-w-0">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.18em] truncate">{series}</p>
          <h3 className="mt-1 text-[13px] font-sans font-black tracking-normal text-slate-900">{selectedYear} {label}</h3>
        </div>
        <Calendar className="w-4 h-4 text-racing-red" />
      </div>
      <div className="flex gap-2">
        {years.map(year => (
          <button key={year} onClick={() => onYear(year)} className={`flex-1 rounded-xl py-2 text-[10px] font-black border ${selectedYear === year ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-500 border-slate-100'}`}>
            {year}
          </button>
        ))}
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 border border-slate-100 p-2">
      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
      <p className="text-[11px] font-black text-slate-900 mt-1 mono-data truncate">{value}</p>
    </div>
  );
}

function StandingRow({ position, name, meta, points, onFocus }: { key?: React.Key; position: number; name: string; meta: string; points: number; onFocus: () => void }) {
  return (
    <div className="glass-morphism rounded-2xl p-4 flex items-center gap-5 border border-white/80 group active:scale-[0.99] transition-all">
      <span className={`w-6 text-center text-sm font-display font-black italic tabular-nums ${position <= 3 ? 'text-racing-red' : 'text-slate-300'}`}>{position.toString().padStart(2, '0')}</span>
      <div className="flex-1 min-w-0">
        <h4 className="text-[13px] font-black text-slate-900 uppercase tracking-tight italic truncate">{name}</h4>
        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest truncate">{meta}</p>
      </div>
      <div className="text-right">
        <p className="text-[13px] font-black text-slate-900 mono-data">{points} <span className="text-[9px] text-slate-400 font-sans uppercase">pts</span></p>
        <button onClick={onFocus} className="mt-1 text-[8px] font-black text-racing-red uppercase tracking-widest">设为主关注</button>
      </div>
    </div>
  );
}

function ResultDetail({
  row,
  raceName,
  resultLabel,
  onBack,
  onShare,
}: {
  row: ResultRow;
  raceName: string;
  resultLabel: string;
  onBack: () => void;
  onShare: () => void;
}) {
  return (
    <div className="space-y-5">
      <button onClick={onBack} className="flex items-center gap-2 text-[11px] font-black text-slate-500 active:text-racing-red">
        <ArrowLeft className="w-4 h-4" /> 返回结果
      </button>

      <div className="glass-morphism rounded-[2rem] p-5 border border-white/80 shadow-premium space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] font-black text-racing-red uppercase tracking-[0.22em]">{raceName}</p>
            <h2 className="mt-2 text-[22px] font-display font-black italic text-slate-900 leading-tight">{row.driver}</h2>
            <p className="mt-2 text-[11px] font-bold text-slate-400">{row.team} · {resultLabel}</p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white flex flex-col items-center justify-center shadow-xl flex-none">
            <span className="text-[9px] font-black uppercase tracking-widest">POS</span>
            <span className="text-xl font-black italic leading-none">{row.pos}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <MiniStat label="圈数 / 阶段" value={row.laps} />
          <MiniStat label="总时间 / 差距" value={row.time} />
          <MiniStat label="平均速度" value={row.avg} />
          <MiniStat label="进站次数" value={row.stops} />
          <MiniStat label="积分" value={row.points} />
          <MiniStat label="退赛 / 备注" value={row.reason || '完赛'} />
        </div>

        <div className="rounded-[1.5rem] bg-white border border-slate-100 p-4">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">赛车信息</p>
          <div className="grid grid-cols-2 gap-3 mt-3">
            <MiniStat label="底盘" value={row.chassis} />
            <MiniStat label="引擎" value={row.engine} />
          </div>
        </div>

        <button
          onClick={onShare}
          className="w-full h-11 rounded-2xl bg-slate-900 text-white text-[10px] font-black flex items-center justify-center gap-2 active:scale-[0.98]"
        >
          <Share2 className="w-4 h-4" />
          分享这条结果
        </button>
      </div>

      <CommentThread
        contentId={`race-result-${raceName}-${resultLabel}-${row.driver}`}
        title="结果讨论"
        initialComments={[
          { user: 'TimingScreen', role: resultLabel, text: `${row.driver} 这条结果适合和圈速、进站次数、底盘和引擎信息一起看。`, time: '12分钟前', likes: 20 },
          { user: 'StrategyNote', role: '赛后复盘', text: row.reason ? `备注里提到“${row.reason}”，这个点值得单独拆出来讨论。` : '完赛节奏稳定，重点看差距、均速和进站窗口。', time: '31分钟前', likes: 11 },
        ]}
      />
    </div>
  );
}

function EntityDataDetail({ entity, onBack, onFocus }: { entity: typeof MOCK_FOCUS_ENTITIES[number]; onBack: () => void; onFocus: () => void }) {
  return (
    <div className="space-y-5 pb-12">
      <button onClick={onBack} className="flex items-center gap-2 text-[11px] font-black text-slate-500 active:text-racing-red">
        <ArrowLeft className="w-4 h-4" /> 返回资料
      </button>

      <div className="glass-morphism rounded-[2rem] p-5 border border-white/80 shadow-premium space-y-5">
        <div className="flex items-center gap-4">
          <EntityMark entity={entity} size="lg" />
          <div className="min-w-0">
            <p className="text-[10px] font-black text-racing-red uppercase tracking-[0.22em]">{entity.type === 'DRIVER' ? 'Driver Profile' : 'Team Profile'}</p>
            <h2 className="mt-2 text-[22px] font-display font-black italic text-slate-900 leading-tight">{entity.name}</h2>
            <p className="mt-1 text-[11px] font-bold text-slate-400">{entity.recentRank || entity.seriesId.toUpperCase()}</p>
          </div>
        </div>

        <p className="text-[12px] font-bold text-slate-500 leading-relaxed">{entity.bio}</p>

        <div className="grid grid-cols-2 gap-3">
          <MiniStat label="国籍 / 总部" value={entity.type === 'DRIVER' ? entity.nationality || '资料整理中' : entity.headquarters || '资料整理中'} />
          <MiniStat label="生日 / 成立" value={entity.type === 'DRIVER' ? entity.dob || '资料整理中' : entity.founded || '资料整理中'} />
          <MiniStat label="冠军" value={`${entity.championships}`} />
          <MiniStat label="系列" value={entity.seriesId.toUpperCase()} />
        </div>

        <button onClick={onFocus} className="w-full h-11 rounded-2xl bg-racing-red text-white text-[10px] font-black flex items-center justify-center gap-2 active:scale-[0.98]">
          <Star className="w-4 h-4" />
          设为主关注
        </button>
      </div>

      <CommentThread
        contentId={`race-data-entity-${entity.id}`}
        title="资料讨论"
        initialComments={[
          { user: 'StatsKeeper', role: '资料库', text: `${entity.name} 的基础资料、成绩和相关赛事可以集中在这一页更新。`, time: '18分钟前', likes: 15 },
        ]}
      />
    </div>
  );
}

function TeamDataDetail({ team, onBack, onFocus }: { team: RaceTeamProfile; onBack: () => void; onFocus: () => void }) {
  return (
    <div className="space-y-5 pb-12">
      <button onClick={onBack} className="flex items-center gap-2 text-[11px] font-black text-slate-500 active:text-racing-red">
        <ArrowLeft className="w-4 h-4" /> 返回资料
      </button>

      <div className="glass-morphism rounded-[2rem] overflow-hidden border border-white/80 shadow-premium">
        <div className="h-40 relative bg-slate-900">
          <img src={team.carImage} alt="" className="w-full h-full object-cover opacity-65" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/15 to-transparent" />
          <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[9px] font-black text-white/70 uppercase tracking-[0.22em]">Team Profile</p>
              <h2 className="mt-1 text-[22px] font-display font-black italic text-white leading-tight">{team.name}</h2>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-white text-slate-900 flex items-center justify-center text-[12px] font-black italic flex-none">
              {team.logo}
            </div>
          </div>
        </div>

        <div className="p-5 space-y-5">
          <div className="grid grid-cols-3 gap-2">
            <MiniStat label="总部" value={team.base} />
            <MiniStat label="冠军" value={`${team.championships}`} />
            <MiniStat label="车手" value={`${team.drivers.length || 0}`} />
          </div>

          <div className="rounded-[1.5rem] bg-white border border-slate-100 p-4">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">阵容</p>
            <div className="flex flex-wrap gap-2 mt-3">
              {(team.drivers.length ? team.drivers : ['阵容整理中']).map(driver => (
                <span key={driver} className="px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-[9px] font-black text-slate-500">
                  {driver}
                </span>
              ))}
            </div>
          </div>

          <button onClick={onFocus} className="w-full h-11 rounded-2xl bg-racing-red text-white text-[10px] font-black flex items-center justify-center gap-2 active:scale-[0.98]">
            <Star className="w-4 h-4" />
            设为主关注
          </button>
        </div>
      </div>

      <CommentThread
        contentId={`race-data-team-${team.id}`}
        title="车队讨论"
        initialComments={[
          { user: 'GarageNotes', role: '车队资料', text: `${team.name} 的赛车、阵容和赛季走势可以在这里继续讨论。`, time: '22分钟前', likes: 13 },
        ]}
      />
    </div>
  );
}

function RaceEventDetail({
  race,
  isReminded,
  isSaved,
  onBack,
  onReminder,
  onSave,
  onShare,
  onOpenResults,
}: {
  race: typeof MOCK_RACES[number];
  isReminded: boolean;
  isSaved: boolean;
  onBack: () => void;
  onReminder: () => void;
  onSave: () => void;
  onShare: () => void;
  onOpenResults: () => void;
}) {
  return (
    <div className="space-y-5">
      <button onClick={onBack} className="flex items-center gap-2 text-[11px] font-black text-slate-500 active:text-racing-red">
        <ArrowLeft className="w-4 h-4" /> 返回赛程
      </button>

      <div className="glass-morphism rounded-[2rem] overflow-hidden border border-white/80 shadow-premium">
        <div className="h-52 relative bg-slate-950">
          <img
            src="https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&q=80&w=700"
            alt=""
            className="w-full h-full object-cover opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/25 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5">
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="text-[9px] font-black bg-racing-red text-white px-2 py-1 rounded-full">{race.status === 'LIVE' ? 'LIVE NOW' : race.status}</span>
              <span className="text-[9px] font-black bg-white/15 text-white px-2 py-1 rounded-full">{race.date}</span>
            </div>
            <h2 className="text-[22px] font-display font-black italic text-white leading-tight">{race.name}</h2>
            <p className="mt-2 text-[11px] font-bold text-white/70 flex items-center gap-1.5">
              <Map className="w-3.5 h-3.5" /> {race.circuit}
            </p>
          </div>
        </div>

        <div className="p-5 space-y-5">
          <div className="grid grid-cols-3 gap-2">
            <button onClick={onReminder} className={`h-11 rounded-2xl border flex items-center justify-center gap-2 text-[10px] font-black active:scale-[0.98] ${isReminded ? 'bg-racing-red/5 border-racing-red/10 text-racing-red' : 'bg-white border-slate-100 text-slate-500'}`}>
              <BellRing className="w-4 h-4" />
              {isReminded ? '已提醒' : '提醒'}
            </button>
            <button onClick={onSave} className={`h-11 rounded-2xl border flex items-center justify-center gap-2 text-[10px] font-black active:scale-[0.98] ${isSaved ? 'bg-racing-red/5 border-racing-red/10 text-racing-red' : 'bg-white border-slate-100 text-slate-500'}`}>
              <Bookmark className="w-4 h-4" />
              {isSaved ? '已收藏' : '收藏'}
            </button>
            <button onClick={onShare} className="h-11 rounded-2xl bg-slate-900 text-white flex items-center justify-center gap-2 text-[10px] font-black active:scale-[0.98]">
              <Share2 className="w-4 h-4" />
              分享
            </button>
          </div>

          <div className="rounded-[1.5rem] bg-white border border-slate-100 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">比赛日程</p>
              <button onClick={onOpenResults} className="text-[10px] font-black text-racing-red">查看结果</button>
            </div>
            {(race.sessions.length ? race.sessions : [{ id: 'tbc', name: '赛程待确认', time: race.date, status: race.status }]).map(session => (
              <div key={session.id} className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-100 px-3 py-2">
                <div>
                  <p className="text-[11px] font-black text-slate-800">{session.name}</p>
                  <p className="text-[9px] font-bold text-slate-400 mt-0.5">{session.time}</p>
                </div>
                <span className="text-[9px] font-black text-racing-red">{session.result || session.status}</span>
              </div>
            ))}
          </div>

          {race.trackDetail && (
            <div className="grid grid-cols-2 gap-2">
              <MiniStat label="赛道长度" value={race.trackDetail.length} />
              <MiniStat label="弯角" value={`${race.trackDetail.turns}`} />
              <MiniStat label="比赛圈数" value={`${race.trackDetail.laps}`} />
              <MiniStat label="最快纪录" value={race.trackDetail.record.time} />
            </div>
          )}

          <button
            onClick={onShare}
            className="w-full h-11 rounded-2xl bg-white border border-slate-100 text-[10px] font-black text-slate-500 flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <Ticket className="w-4 h-4" />
            票务 / 行程
          </button>
        </div>
      </div>

      <CommentThread
        contentId={`race-event-${race.id}`}
        title="赛事讨论"
        initialComments={buildRaceEventComments(race)}
      />
    </div>
  );
}

function ArticleDetail({
  news,
  related,
  onBack,
  onShare,
  onOpenRelated,
}: {
  news: NewsItem;
  related: NewsItem[];
  onBack: () => void;
  onShare: (text: string) => void;
  onOpenRelated: (id: string) => void;
}) {
  return (
    <div className="space-y-5">
      <button onClick={onBack} className="flex items-center gap-2 text-[11px] font-black text-slate-500 active:text-racing-red">
        <ArrowLeft className="w-4 h-4" /> 返回动态
      </button>
      <div className="glass-morphism rounded-3xl overflow-hidden border border-white/80 shadow-premium">
        <div className="h-44 relative">
          <img src={news.image} className="w-full h-full object-cover" alt="" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />
          <div className="absolute bottom-4 left-5 right-5">
            <div className="flex gap-2 mb-2">
              <span className="text-[9px] font-black bg-racing-red text-white px-2 py-1 rounded-full">{news.category || '快讯'}</span>
              <span className="text-[9px] font-black bg-white/15 text-white px-2 py-1 rounded-full">{news.source}</span>
            </div>
            <h3 className="text-xl font-black text-white leading-tight">{news.title}</h3>
          </div>
        </div>
        <div className="p-5 space-y-5">
          <ArticleBody text={news.body || news.summary} fallback="这条动态已关联到当前赛事和资料库。" />
          <div>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">分享 / 复制链接</p>
            <div className="grid grid-cols-3 gap-2">
              {shareTargets.map(target => (
                <button
                  key={target}
                  onClick={() => onShare(`${target} · ${news.title}`)}
                  className="rounded-xl bg-slate-100 text-slate-500 text-[9px] font-black px-2 py-2 active:scale-95"
                >
                  {target}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            {[
              { title: '核心看点', text: '把比赛节奏、技术变化和争议点放在一起看，用户能更快理解这条新闻为什么重要。' },
              { title: '趋势判断', text: '这条内容已和赛程、结果、积分和社区评分形成持续追踪线。' },
            ].map(section => (
              <div key={section.title} className="rounded-2xl bg-white border border-slate-100 p-4">
                <h4 className="text-xs font-black text-slate-900">{section.title}</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed mt-1">{section.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <CommentThread
        contentId={`race-article-${news.id}`}
        title="资讯评论"
        initialComments={buildArticleComments(news)}
      />
      {related.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 px-1">推荐相关阅读</h3>
          {related.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpenRelated(item.id)}
              className="w-full text-left glass-morphism rounded-2xl p-4 border border-white/80 active:scale-[0.99] transition-all"
            >
              <h4 className="text-xs font-black text-slate-900 line-clamp-2">{item.title}</h4>
              <p className="text-[9px] font-bold text-slate-400 mt-1">{item.source} · {item.time}</p>
            </button>
          ))}
        </div>
      )}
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
        <p key={`${index}-${paragraph.slice(0, 16)}`} className="text-[13px] leading-relaxed text-slate-600 font-medium">
          {paragraph}
        </p>
      ))}
    </div>
  );
}

function buildRaceEventComments(race: typeof MOCK_RACES[number]): ThreadCommentSeed[] {
  return [
    {
      user: 'RaceWeekend',
      role: '赛程提醒',
      text: `${race.name} 这种详情页应该把练习、排位、正赛和结果入口放在一起，比列表展开清楚很多。`,
      time: '20分钟前',
      likes: 18,
    },
    {
      user: 'TrackNotes',
      role: '观赛党',
      text: `${race.circuit} 的赛道信息、天气和票务入口集中在详情页里更好查。`,
      time: '37分钟前',
      likes: 12,
    },
  ];
}

function VideoDetail({ video, onBack }: { video: typeof MOCK_VIDEO_ITEMS[number]; onBack: () => void }) {
  return (
    <div className="space-y-5">
      <button onClick={onBack} className="flex items-center gap-2 text-[11px] font-black text-slate-500 active:text-racing-red">
        <ArrowLeft className="w-4 h-4" /> 返回视频
      </button>
      <div className="glass-morphism rounded-3xl overflow-hidden border border-white/80 shadow-premium">
        <div className="h-48 bg-slate-950 relative flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(225,29,72,0.32),transparent_34%),radial-gradient(circle_at_80%_70%,rgba(37,99,235,0.22),transparent_32%)]" />
          <PlayCircle className="relative z-10 w-16 h-16 text-white drop-shadow-xl" />
          <span className="absolute right-5 bottom-5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[10px] font-black text-white">
            {video.duration}
          </span>
        </div>
        <div className="p-5 space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-black bg-racing-red text-white px-2 py-1 rounded-full">{video.type}</span>
            <span className="text-[9px] font-black bg-slate-100 text-slate-500 px-2 py-1 rounded-full">{video.date}</span>
          </div>
          <h3 className="text-xl font-display font-black italic text-slate-900 leading-tight">{video.title}</h3>
          <p className="text-[12px] font-bold text-slate-500 leading-relaxed">
            {video.driver} · {video.team} · {video.event}。视频页集中展示片段信息、人物标签和评论讨论。
          </p>
          <div className="grid grid-cols-3 gap-2">
            <MiniStat label="车手" value={video.driver} />
            <MiniStat label="车队" value={video.team} />
            <MiniStat label="地点" value={video.location} />
          </div>
        </div>
      </div>
      <CommentThread
        contentId={`race-video-${video.id}`}
        title="视频评论"
        initialComments={buildVideoComments(video)}
      />
    </div>
  );
}

function GalleryDetail({ gallery, onBack }: { gallery: typeof MOCK_PHOTO_GALLERIES[number]; onBack: () => void }) {
  return (
    <div className="space-y-5">
      <button onClick={onBack} className="flex items-center gap-2 text-[11px] font-black text-slate-500 active:text-racing-red">
        <ArrowLeft className="w-4 h-4" /> 返回图集
      </button>
      <div className="glass-morphism rounded-3xl overflow-hidden border border-white/80 shadow-premium">
        <div className="h-56 relative">
          <img src={gallery.cover} className="w-full h-full object-cover" alt="" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/10 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5">
            <div className="flex gap-2 mb-3">
              <span className="text-[9px] font-black bg-racing-red text-white px-2 py-1 rounded-full">Photo Gallery</span>
              <span className="text-[9px] font-black bg-white/15 text-white px-2 py-1 rounded-full">{gallery.count} 张</span>
            </div>
            <h3 className="text-xl font-black text-white leading-tight">{gallery.title}</h3>
          </div>
        </div>
        <div className="p-5 space-y-4">
          <p className="text-[12px] font-bold text-slate-500 leading-relaxed">
            {gallery.event} · {gallery.date}。图集页按赛事日期、照片数量和关键标签整理，方便集中浏览。
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[0, 1, 2, 3].map(index => (
              <div key={index} className="aspect-[4/3] rounded-2xl overflow-hidden relative bg-slate-100 border border-slate-100">
                <img src={gallery.cover} className="w-full h-full object-cover" alt="" />
                <span className="absolute right-2 bottom-2 rounded-full bg-slate-950/70 text-white text-[8px] font-black px-2 py-0.5">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <CommentThread
        contentId={`race-gallery-${gallery.id}`}
        title="图集评论"
        initialComments={buildGalleryComments(gallery)}
      />
    </div>
  );
}

function buildArticleComments(news: typeof MOCK_NEWS[number]): ThreadCommentSeed[] {
  return [
    {
      user: 'RaceData_Leo',
      role: '数据党',
      text: `这篇 ${news.category || '资讯'} 最好继续补时间线，尤其是和赛程、结果、车手评分的关联。`,
      time: '21分钟前',
      likes: 31,
    },
    {
      user: '围场电台',
      role: '车迷',
      text: '评论区能直接讨论文章观点，适合按技术、策略和争议点继续交流。',
      time: '38分钟前',
      likes: 16,
    },
  ];
}

function buildVideoComments(video: typeof MOCK_VIDEO_ITEMS[number]): ThreadCommentSeed[] {
  return [
    {
      user: 'ApexReplay',
      role: '视频党',
      text: `${video.duration} 这种短视频适合做关键片段标记，方便直接跳到超车、采访或技术点。`,
      time: '9分钟前',
      likes: 12,
    },
    {
      user: 'SlowMo分析师',
      role: '技术分析',
      text: `${video.driver}、${video.team}、${video.event} 这些标签适合继续串联更多片段。`,
      time: '27分钟前',
      likes: 8,
    },
  ];
}

function buildGalleryComments(gallery: typeof MOCK_PHOTO_GALLERIES[number]): ThreadCommentSeed[] {
  return [
    {
      user: '围场摄影师',
      role: '图片库',
      text: `${gallery.count} 张图可以按练习赛、排位、正赛和维修区继续分组，会更好翻。`,
      time: '14分钟前',
      likes: 19,
    },
    {
      user: 'WallpaperCollector',
      role: '收藏党',
      text: '图集页适合沉淀收藏、分享和壁纸向内容，这块会很有用户黏性。',
      time: '45分钟前',
      likes: 11,
    },
  ];
}
