import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Calendar,
  Check,
  ChevronRight,
  CircleDollarSign,
  Database,
  FileText,
  Flag,
  Gamepad2,
  Gauge,
  GitCompare,
  LayoutGrid,
  Monitor,
  MessageCircle,
  Search,
  Settings2,
  Shield,
  Star,
  Trophy,
  Users,
  Wrench,
  Zap,
} from 'lucide-react';
import { useApp } from '../../AppContext';

type SimPage = 'hub' | 'equipment' | 'games' | 'activities' | 'profile';
type EquipmentCategory = 'base' | 'pedals' | 'shifter' | 'handbrake' | 'cockpit' | 'display';
type GameTab = 'newbie' | 'settings' | 'mods' | 'online' | 'support';
type EquipmentTool = '设备库' | '兼容性' | '设置分享' | '装机秀';

const SIM_ENTRY_CARDS = [
  {
    id: 'equipment',
    title: '设备',
    subtitle: '查品牌、看分类、比参数、看兼容',
    badge: 'Equipment',
    icon: Shield,
    tone: 'text-blue-500',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=500'
  },
  {
    id: 'games',
    title: '游戏',
    subtitle: '看每个游戏是做什么的，再进专属页',
    badge: 'Games',
    icon: Gamepad2,
    tone: 'text-green-500',
    image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&q=80&w=500'
  },
  {
    id: 'activities',
    title: '活动',
    subtitle: '社区比赛、联赛招募、练习赛、挑战赛',
    badge: 'Events',
    icon: Flag,
    tone: 'text-racing-red',
    image: 'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&q=80&w=500'
  },
  {
    id: 'profile',
    title: '我的',
    subtitle: '个人车库、常玩游戏、最好成绩、收藏',
    badge: 'Profile',
    icon: Users,
    tone: 'text-amber-500',
    image: 'https://images.unsplash.com/photo-1533130061792-64b345e4a833?auto=format&fit=crop&q=80&w=500'
  }
] as const;

const EQUIPMENT_CATEGORIES = [
  { id: 'base', label: '方向盘基座' },
  { id: 'pedals', label: '踏板' },
  { id: 'shifter', label: '排挡' },
  { id: 'handbrake', label: '手刹' },
  { id: 'cockpit', label: '座舱' },
  { id: 'display', label: '显示器 / VR' }
] as const;

const EQUIPMENT_CONTENT_BLOCKS: Array<{ title: EquipmentTool; text: string; icon: React.ElementType }> = [
  { title: '设备库', text: '参数、价格区间、适合人群', icon: Database },
  { title: '兼容性', text: '设备和平台/游戏是否可用', icon: Settings2 },
  { title: '设置分享', text: 'FFB、踏板曲线、按键映射', icon: Wrench },
  { title: '装机秀', text: '展示 rig 和完整配置单', icon: Monitor },
];

const EQUIPMENT_CATEGORY_VISUALS: Record<EquipmentCategory, string> = {
  base: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=500',
  pedals: 'https://images.unsplash.com/photo-1614200179396-2bdb77ebf81b?auto=format&fit=crop&q=80&w=500',
  shifter: 'https://images.unsplash.com/photo-1541447271487-09612b3f49f7?auto=format&fit=crop&q=80&w=500',
  handbrake: 'https://images.unsplash.com/photo-1562061172-75c737c6522f?auto=format&fit=crop&q=80&w=500',
  cockpit: 'https://images.unsplash.com/photo-1533130061792-64b345e4a833?auto=format&fit=crop&q=80&w=500',
  display: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&q=80&w=500',
};

const EQUIPMENT_LIBRARY = [
  {
    id: 'eq-r12',
    brand: 'Moza',
    name: 'R12 直驱基座',
    category: 'base',
    platform: 'PC',
    price: '¥3999',
    fit: '进阶 PC 玩家',
    specs: { 扭矩: '12Nm', 架构: '直驱', 材质: '航空级铝合金', 兼容: 'PC' }
  },
  {
    id: 'eq-alpha-mini',
    brand: 'Simagic',
    name: 'Alpha Mini',
    category: 'base',
    platform: 'PC',
    price: '¥4280',
    fit: '联赛和耐力赛玩家',
    specs: { 扭矩: '10Nm', 架构: '直驱', 生态: '完整', 兼容: 'PC' }
  },
  {
    id: 'eq-p1000',
    brand: 'Simagic',
    name: 'P1000 踏板',
    category: 'pedals',
    platform: 'PC',
    price: '¥2899',
    fit: '想先提升刹车控制',
    specs: { 传感: '称重', 结构: '液压可选', 兼容: 'PC', 人群: 'GT / 耐力赛' }
  },
  {
    id: 'eq-csl-v2',
    brand: 'Fanatec',
    name: 'CSL Elite V2',
    category: 'pedals',
    platform: 'Xbox',
    price: '¥2199',
    fit: '主机和 PC 双平台',
    specs: { 传感: '称重', 结构: '金属骨架', 兼容: 'PC / Xbox', 人群: '入门到进阶' }
  },
  {
    id: 'eq-hgp',
    brand: 'Moza',
    name: 'HGP 排挡',
    category: 'shifter',
    platform: 'PC',
    price: '¥999',
    fit: '街车和拉力玩家',
    specs: { 类型: 'H 挡', 手感: '机械阻尼', 兼容: 'PC', 人群: '拉力 / 街车' }
  },
  {
    id: 'eq-hbp',
    brand: 'Moza',
    name: 'HBP 手刹',
    category: 'handbrake',
    platform: 'PC',
    price: '¥699',
    fit: '漂移和 WRC 玩家',
    specs: { 传感: '霍尔', 结构: '金属', 兼容: 'PC', 人群: '拉力 / 漂移' }
  },
  {
    id: 'eq-art',
    brand: 'GT Omega',
    name: 'ART 座舱',
    category: 'cockpit',
    platform: 'PC',
    price: '¥1699',
    fit: '空间有限的新手',
    specs: { 类型: '入门 rig', 扩展: '可加支架', 占地: '中等', 人群: '桌面升级党' }
  },
  {
    id: 'eq-quest3',
    brand: 'Meta',
    name: 'Quest 3',
    category: 'display',
    platform: 'PC',
    price: '¥3499',
    fit: '沉浸优先玩家',
    specs: { 类型: 'VR', 视野: '沉浸感强', 占地: '低', 人群: '单人练习 / 热圈' }
  }
] as const;

const COMPATIBILITY_ROWS = [
  { hardware: 'Fanatec CSL DD', platform: 'Xbox', game: 'ACC', status: '可用', note: '需要对应认证盘体' },
  { hardware: 'Moza R5', platform: 'PlayStation', game: 'GT7', status: '受限', note: '需要转接方案，稳定性一般' },
  { hardware: 'Quest 3', platform: 'PC', game: 'iRacing', status: '推荐', note: '社区调校成熟，体验稳定' }
];

const RIG_SHOWCASE = [
  { user: 'RigLab_老高', title: '双用途 GT / Rally 座舱', gear: 'Simagic Alpha + P1000 + Quest 3', likes: '2.4k' },
  { user: 'MonzaLateBraker', title: '桌面党升级第一套直驱', gear: 'Moza R9 + 称重踏板 + 34 寸带鱼屏', likes: '1.1k' }
];

const SETTINGS_SHARES = [
  { title: 'ACC GT3 入门 FFB', detail: '适合 5-9Nm 直驱，强调路感和容错' },
  { title: 'EA WRC 手刹曲线模板', detail: '适合霍尔手刹和序列挡玩家' }
];

const PREBUY_TAGS = ['预算 3000-5000', '桌面空间小', '夜间噪音敏感', '主机兼容优先', '只玩 GT3', '拉力为主'];

const GAMES = [
  {
    id: 'iracing',
    name: 'iRacing',
    summary: '官方赛季、Rating、耐力赛和结构化多人体验',
    intro: '适合想认真跑排位、联赛和耐力赛的玩家，内容沉淀和多人生态都很成熟。',
    highlights: ['Rookie Mazda', 'GT3 固定赛', 'IMSA', '耐力赛'],
    servers: ['Rookie Mazda 晚间房', 'GT3 固定赛高峰时段', 'IMSA 周末耐力练习'],
    tabs: {
      newbie: ['先跑 MX-5 和 GR86，优先把赛道熟悉度提上来。', '新手不要急着卷 iRating，先把 incident 控下来。'],
      settings: ['FFB 建议先避免削波，再按车型微调细节。', '超宽屏和三屏建议按真实坐姿重标视角。'],
      mods: ['iRacing 不走传统 MOD 路线，更适合整理工具、涂装和 HUD 资源。'],
      online: ['重点看 Rookie、GT3、IMSA 和耐力赛时段。'],
      support: ['高频问题集中在掉帧、语音、踏板死区和黑旗规则。']
    }
  },
  {
    id: 'acc',
    name: 'ACC',
    summary: 'GT3 / GT4 体验成熟，调校和长距离讨论氛围强',
    intro: '适合 GT3 玩家做 setup、跑联机和复盘热圈，也是最适合做结构化内容沉淀的游戏之一。',
    highlights: ['GT3 Setup', 'LFM', '耐力赛', '热圈复盘'],
    servers: ['LFM 排位入口', '社区 GT3 夜赛', 'Monza 新手练习房'],
    tabs: {
      newbie: ['先从 Monza、Spa、Barcelona 这种高频赛道入门。', '新手先练胎温和刹车释放，不要先卷 setup。'],
      settings: ['转向锁、踏板曲线和 TC/ABS 档位是最常见入门问题。', '推荐把 setup 分享做成结构化字段上传。'],
      mods: ['ACC MOD 不算主线，但 HUD、涂装和工具类需求很稳定。'],
      online: ['适合沉淀 LFM 入口、常用联机房和每周热门排位时段。'],
      support: ['掉线、无法进房、方向盘识别和更新兼容是高频反馈。']
    }
  },
  {
    id: 'lmu',
    name: 'Le Mans Ultimate',
    summary: 'WEC 与耐力赛规则天然适合做战术和复盘沉淀',
    intro: '适合喜欢 Hypercar、长距离和策略讨论的玩家，特别适合发展小队和车队内容。',
    highlights: ['Hypercar', '车队战术', '夜赛', '双人耐力'],
    servers: ['社区周赛', 'Hypercar 练习夜场', '双人耐力测试房'],
    tabs: {
      newbie: ['重点做耐力赛流程、蓝旗礼让和 traffic 管理入门。'],
      settings: ['建议单独整理混动能量、轮胎和夜赛可视化参数。'],
      mods: ['工具链还在生长期，更适合做资源导航而非深 MOD 社区。'],
      online: ['主推周赛、车队招募和夜赛时段推荐。'],
      support: ['热点在性能优化、网络同步和赛事稳定性。']
    }
  },
  {
    id: 'wrc',
    name: 'EA WRC',
    summary: '拉力玩家关注手刹、路书、路感和连续练习',
    intro: '适合想做拉力玩家社区的人群，活动、俱乐部和手刹调校都是天然内容点。',
    highlights: ['拉力手刹', '赛段挑战', '俱乐部赛', '路书节奏'],
    servers: ['周末俱乐部挑战', '芬兰赛段刷圈组', 'WRC 新手夜聊群'],
    tabs: {
      newbie: ['新手先解决节奏和视线，不要先追极限推。'],
      settings: ['推荐独立维护手刹、序列挡、方向盘锁角模板。'],
      mods: ['可沉淀 liveries、音效和视觉包整合帖。'],
      online: ['俱乐部招募和阶段赛约跑最适合做增长入口。'],
      support: ['高频问题集中在外设识别、手刹曲线和稳定性。']
    }
  }
] as const;

const GAME_VISUALS: Record<string, string> = {
  iRacing: 'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&q=80&w=600',
  ACC: 'https://images.unsplash.com/photo-1511994298241-608e28f14fde?auto=format&fit=crop&q=80&w=600',
  'Le Mans Ultimate': 'https://images.unsplash.com/photo-1547915707-146aa238805f?auto=format&fit=crop&q=80&w=600',
  'EA WRC': 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&q=80&w=600',
};

const ACTIVITY_VISUALS = [
  'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&q=80&w=500',
  'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&q=80&w=500',
  'https://images.unsplash.com/photo-1547915707-146aa238805f?auto=format&fit=crop&q=80&w=500',
  'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&q=80&w=500',
];

const ACTIVITY_BOARDS = [
  { title: '社区 GT3 夜赛', subtitle: 'ACC · Monza · 20:30 发车', meta: '报名中 48 人' },
  { title: '新手练习营', subtitle: 'iRacing · Rookie Mazda 训练', meta: '每周二固定开房' },
  { title: '周末耐力搭档招募', subtitle: 'LMU · 双人耐力小队', meta: '缺主力车手 / 工程师' },
  { title: 'WRC 俱乐部挑战', subtitle: 'EA WRC · Finland 赛段', meta: '已开赛 3 天' }
];

const LEAGUE_RECRUITMENTS = [
  { team: 'Night Stint Racing', game: 'LMU', need: '耐力赛主力车手 / 战略手', note: '周三晚集训，周末正赛' },
  { team: 'Apex Friends', game: 'ACC', need: 'GT3 新人和数据党', note: '欢迎新手，重视复盘' }
];

export default function GearView() {
  const { toggleSavedItem, isSavedItem, userProfile, setUserProfile, setView, openRoute, savedItems, routeIntent, clearRouteIntent } = useApp();
  const [page, setPage] = useState<SimPage>('hub');
  const [selectedEquipmentCategory, setSelectedEquipmentCategory] = useState<EquipmentCategory | null>(null);
  const [selectedEquipmentId, setSelectedEquipmentId] = useState<string | null>(null);
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [selectedGame, setSelectedGame] = useState<(typeof GAMES)[number] | null>(null);
  const [gameTab, setGameTab] = useState<GameTab>('newbie');
  const [activeEquipmentBlock, setActiveEquipmentBlock] = useState<EquipmentTool>('设备库');
  const [selectedEquipmentTool, setSelectedEquipmentTool] = useState<EquipmentTool | null>(null);
  const [selectedPrebuyTags, setSelectedPrebuyTags] = useState<string[]>([]);
  const [selectedGameTopic, setSelectedGameTopic] = useState('');
  const [joinedServers, setJoinedServers] = useState<string[]>([]);
  const [joinedActivities, setJoinedActivities] = useState<string[]>([]);
  const [appliedTeams, setAppliedTeams] = useState<string[]>([]);
  const [simToast, setSimToast] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page, selectedGame, gameTab, selectedEquipmentTool]);

  const categoryEquipment = selectedEquipmentCategory
    ? EQUIPMENT_LIBRARY.filter((item) => item.category === selectedEquipmentCategory)
    : [];
  const selectedEquipment = EQUIPMENT_LIBRARY.find((item) => item.id === selectedEquipmentId) || categoryEquipment[0] || EQUIPMENT_LIBRARY[0];
  const comparedEquipment = compareIds
    .map(id => EQUIPMENT_LIBRARY.find(item => item.id === id))
    .filter(Boolean) as Array<(typeof EQUIPMENT_LIBRARY)[number]>;

  useEffect(() => {
    if (routeIntent?.view !== 'gear') return;

    if (routeIntent.kind === 'gear') {
      const target = EQUIPMENT_LIBRARY.find(item => item.id === routeIntent.id);
      if (target) {
        setPage('equipment');
        setSelectedEquipmentTool(null);
        setSelectedBrand(null);
        setSelectedEquipmentCategory(target.category as EquipmentCategory);
        setSelectedEquipmentId(target.id);
      }
    }

    if (routeIntent.kind === 'game' || routeIntent.kind === 'setup') {
      const targetGame = GAMES.find(game => game.id === routeIntent.id) ||
        GAMES.find(game => routeIntent.id?.includes(game.id)) ||
        GAMES.find(game => routeIntent.id?.toLowerCase().includes(game.name.toLowerCase()));

      if (targetGame) {
        setPage('games');
        setSelectedGame(targetGame);
        setGameTab('settings');
        setSelectedGameTopic('');
      } else {
        setPage('games');
      }
    }

    if (routeIntent.kind === 'brand' && routeIntent.id) {
      setPage('equipment');
      setSelectedEquipmentTool(null);
      setSelectedEquipmentCategory(null);
      setSelectedEquipmentId(null);
      setSelectedBrand(routeIntent.id);
    }

    clearRouteIntent();
  }, [routeIntent, clearRouteIntent]);

  const toggleCompare = (id: string) => {
    setCompareIds(previous => {
      if (previous.includes(id)) return previous.filter(item => item !== id);
      return [...previous.slice(-1), id];
    });
  };
  const saveEquipment = (item: (typeof EQUIPMENT_LIBRARY)[number]) => {
    toggleSavedItem({
      id: `gear-${item.id}`,
      title: `${item.brand} ${item.name}`,
      type: 'gear',
      meta: `${item.price} · ${item.fit}`
    });
  };
  const showSimToast = (message: string) => {
    setSimToast(message);
    window.setTimeout(() => setSimToast(''), 1500);
  };
  const toggleFavoriteGame = (gameName: string) => {
    const hasGame = userProfile.favoriteGames.includes(gameName);
    setUserProfile({
      ...userProfile,
      favoriteGames: hasGame
        ? userProfile.favoriteGames.filter(game => game !== gameName)
        : [...userProfile.favoriteGames, gameName]
    });
    showSimToast(hasGame ? `${gameName} 已从常玩游戏移除` : `${gameName} 已加入常玩游戏`);
  };
  const toggleActivityJoin = (title: string) => {
    setJoinedActivities(previous => previous.includes(title) ? previous.filter(item => item !== title) : [...previous, title]);
    showSimToast(joinedActivities.includes(title) ? '已取消报名' : '已报名，赛前提醒会同步到消息中心');
  };
  const toggleTeamApply = (team: string) => {
    setAppliedTeams(previous => previous.includes(team) ? previous.filter(item => item !== team) : [...previous, team]);
    showSimToast(appliedTeams.includes(team) ? '已撤回申请' : '已提交车队申请');
  };
  const togglePrebuyTag = (tag: string) => {
    setSelectedPrebuyTags(previous => previous.includes(tag) ? previous.filter(item => item !== tag) : [...previous, tag]);
  };
  const toggleServerJoin = (server: string) => {
    setJoinedServers(previous => previous.includes(server) ? previous.filter(item => item !== server) : [...previous, server]);
    showSimToast(joinedServers.includes(server) ? '已取消关注服务器' : '已关注联机入口');
  };

  const renderBackHeader = (title: string, description: string, onBack: () => void) => (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-2xl bg-white border border-slate-100 shadow-premium flex items-center justify-center active:scale-95 transition-all"
          aria-label={`返回${title}上级`}
        >
          <ArrowLeft className="w-4 h-4 text-slate-500" />
        </button>
        <div>
          <p className="text-[9px] font-black text-racing-blue uppercase tracking-[0.18em]">Simulation</p>
          <h2 className="text-xl font-display font-black italic text-slate-900 mt-0.5">{title}</h2>
        </div>
      </div>

      <div className="glass-morphism rounded-[1.5rem] p-4 border border-white/80">
        <p className="text-[11px] font-bold text-slate-500 leading-relaxed">{description}</p>
      </div>
    </div>
  );

  const renderHub = () => (
    <div className="space-y-5">
      <div className="glass-morphism rounded-[1.5rem] p-3.5 border border-white/80 overflow-hidden relative">
        <div className="absolute -right-8 -top-10 w-24 h-24 rounded-full bg-racing-red/5 blur-2xl" />
        <div className="relative z-10 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[9px] font-black text-racing-blue uppercase tracking-[0.18em]">Simulation</p>
            <h2 className="text-lg font-display font-black italic text-slate-900 mt-0.5">模拟</h2>
          </div>
          <div className="rounded-2xl bg-slate-900 text-white px-3 py-2">
            <p className="text-[9px] font-black uppercase tracking-widest text-white/70">玩家工具区</p>
          </div>
        </div>
        <div className="relative z-10 mt-3 grid grid-cols-[1fr_112px] gap-3 items-stretch">
          <div>
            <p className="text-[11px] font-bold text-slate-500 leading-relaxed">
              从模拟玩家最在意的三件事切入：设备怎么买、设置怎么调、成绩怎么提高。
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              {['设备怎么买', '设置怎么调', '活动怎么找'].map((tag) => (
                <span key={tag} className="px-3 py-1.5 rounded-full bg-slate-100 text-[9px] font-black text-slate-500 border border-slate-200">
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <div className="rounded-[1.25rem] overflow-hidden bg-slate-100 border border-white/80 shadow-sm">
            <img
              src="https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=400"
              alt=""
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {SIM_ENTRY_CARDS.map((card) => (
          <button
            type="button"
            key={card.id}
            onClick={() => {
              setPage(card.id as SimPage);
              setSelectedEquipmentTool(null);
              if (card.id !== 'games') {
                setSelectedGame(null);
              }
            }}
            className="group glass-morphism rounded-[1.35rem] p-2.5 border border-white/80 shadow-premium text-left active:scale-[0.98] transition-all bg-gradient-to-br from-white/95 to-slate-50/70 min-h-[166px] flex flex-col justify-between overflow-hidden"
          >
            <div className="relative h-20 rounded-[1.1rem] overflow-hidden bg-slate-100 border border-white/80">
              <img src={card.image} alt="" className="w-full h-full object-cover transition-transform duration-500 group-active:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />
              <div className="absolute left-2.5 bottom-2.5 w-8 h-8 rounded-2xl bg-white/92 backdrop-blur border border-white flex items-center justify-center shadow-sm">
                <card.icon className={`w-4 h-4 ${card.tone}`} />
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex items-center justify-between gap-2 mt-2">
                <span className="text-[7px] font-black text-racing-blue uppercase tracking-widest">{card.badge}</span>
                <ChevronRight className="w-4 h-4 text-slate-300 group-active:text-racing-red flex-none" />
              </div>
              <h3 className="text-[14px] font-display font-black italic text-slate-900 truncate mt-1">{card.title}</h3>
              <p className="text-[9px] font-bold text-slate-500 leading-relaxed mt-1 line-clamp-2">{card.subtitle}</p>
            </div>
          </button>
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">热门活动 Hot Events</h3>
          <button onClick={() => setPage('activities')} className="text-[10px] font-bold text-racing-blue">查看全部</button>
        </div>
        <div className="space-y-3">
          {ACTIVITY_BOARDS.slice(0, 2).map((item) => (
            <button
              key={item.title}
              onClick={() => setPage('activities')}
              className="w-full glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium text-left active:scale-[0.99] transition-all"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[12px] font-black text-slate-900">{item.title}</p>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1">{item.subtitle}</p>
                </div>
                <Calendar className="w-4 h-4 text-slate-300" />
              </div>
              <p className="text-[10px] text-slate-500 font-bold mt-3">{item.meta}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">设备精选 Equipment Picks</h3>
          <button onClick={() => setPage('equipment')} className="text-[10px] font-bold text-racing-blue">去看设备</button>
        </div>
        <div className="space-y-3">
          {EQUIPMENT_LIBRARY.slice(0, 2).map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setPage('equipment');
                setSelectedEquipmentCategory(item.category);
                setSelectedEquipmentId(item.id);
              }}
              className="w-full glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium text-left active:scale-[0.99] transition-all"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black text-racing-blue uppercase tracking-widest">{item.brand}</p>
                  <h4 className="text-[14px] font-display font-black italic text-slate-900 mt-2">{item.name}</h4>
                </div>
                <span className="text-[12px] font-black text-racing-red mono-data">{item.price}</span>
              </div>
              <p className="text-[10px] text-slate-500 font-bold mt-3">{item.fit}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderEquipment = () => {
    const categoryInfo = EQUIPMENT_CATEGORIES.find((category) => category.id === selectedEquipmentCategory);
    const brandNames = Array.from(new Set(EQUIPMENT_LIBRARY.map(item => item.brand)));

    if (selectedEquipmentTool && !selectedEquipmentCategory && !selectedBrand) {
      return (
        <div className="space-y-6">
          {renderBackHeader(selectedEquipmentTool, '设备内容按独立板块整理，进入后只看当前主题的参数、兼容、设置或装机内容。', () => setSelectedEquipmentTool(null))}

          {selectedEquipmentTool === '设备库' && (
            <div className="grid grid-cols-2 gap-3">
              {EQUIPMENT_CATEGORIES.map(category => {
                const items = EQUIPMENT_LIBRARY.filter(item => item.category === category.id);

                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => {
                      setSelectedEquipmentCategory(category.id);
                      setSelectedEquipmentId(items[0]?.id || null);
                      setSelectedEquipmentTool(null);
                    }}
                    className="glass-morphism rounded-[1.5rem] p-2.5 border border-white/80 shadow-premium text-left active:scale-[0.98] transition-all overflow-hidden"
                  >
                    <div className="relative h-20 rounded-[1.15rem] overflow-hidden bg-slate-100 border border-white/80">
                      <img src={EQUIPMENT_CATEGORY_VISUALS[category.id]} alt="" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent" />
                    </div>
                    <h3 className="text-[14px] font-display font-black italic text-slate-900 truncate mt-3">{category.label}</h3>
                    <p className="text-[10px] font-bold text-slate-500 mt-2">{items.length} 款可查</p>
                  </button>
                );
              })}
            </div>
          )}

          {selectedEquipmentTool === '兼容性' && (
            <div className="space-y-3">
              {COMPATIBILITY_ROWS.map(row => (
                <div key={`${row.hardware}-${row.game}`} className="glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[12px] font-black text-slate-900 truncate">{row.hardware}</p>
                      <p className="text-[9px] font-bold text-slate-400 mt-1">{row.platform} · {row.game}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[9px] font-black ${row.status === '推荐' ? 'bg-green-50 text-green-600' : row.status === '可用' ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'}`}>{row.status}</span>
                  </div>
                  <p className="text-[10px] text-slate-500 font-bold mt-3">{row.note}</p>
                </div>
              ))}
            </div>
          )}

          {selectedEquipmentTool === '设置分享' && (
            <div className="space-y-3">
              {SETTINGS_SHARES.map(item => (
                <div key={item.title} className="glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[12px] font-black text-slate-900">{item.title}</p>
                      <p className="text-[10px] font-bold text-slate-500 leading-relaxed mt-2">{item.detail}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        toggleSavedItem({ id: `setup-library-${item.title}`, title: item.title, type: 'gear', meta: item.detail });
                        showSimToast(isSavedItem(`setup-library-${item.title}`) ? '已取消收藏设置' : '已收藏设置模板');
                      }}
                      className={`w-11 h-11 rounded-2xl border flex items-center justify-center flex-none active:scale-95 ${isSavedItem(`setup-library-${item.title}`) ? 'bg-racing-blue/5 border-racing-blue/10 text-racing-blue' : 'bg-white border-slate-100 text-slate-400'}`}
                      aria-label="收藏设置"
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {selectedEquipmentTool === '装机秀' && (
            <div className="space-y-3">
              {RIG_SHOWCASE.map(item => (
                <div key={item.title} className="glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[12px] font-black text-slate-900 truncate">{item.title}</p>
                      <p className="text-[10px] font-bold text-slate-500 mt-2">{item.user} · {item.gear}</p>
                    </div>
                    <span className="text-[10px] font-black text-racing-red">{item.likes}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (selectedBrand && !selectedEquipmentCategory) {
      const brandEquipment = EQUIPMENT_LIBRARY.filter(item => item.brand === selectedBrand);

      return (
        <div className="space-y-6">
          {renderBackHeader(selectedBrand, '品牌页集中展示该品牌所有设备、覆盖分类、价格区间、适合人群、用户评分和二手行情。', () => setSelectedBrand(null))}

          <div className="glass-morphism rounded-[1.75rem] p-4 border border-white/80 shadow-premium">
            <p className="text-[10px] font-black text-racing-blue uppercase tracking-widest">Brand Garage</p>
            <h3 className="text-xl font-display font-black italic text-slate-900 mt-1">{selectedBrand}</h3>
            <div className="grid grid-cols-3 gap-2.5 mt-4">
              <MiniSimStat label="设备" value={`${brandEquipment.length} 款`} />
              <MiniSimStat label="覆盖" value={`${new Set(brandEquipment.map(item => item.category)).size} 类`} />
              <MiniSimStat label="平台" value={Array.from(new Set(brandEquipment.map(item => item.platform))).join('/')} />
            </div>
          </div>

          <div className="space-y-3">
            {brandEquipment.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setSelectedEquipmentCategory(item.category as EquipmentCategory);
                  setSelectedEquipmentId(item.id);
                }}
                className="w-full glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium text-left active:scale-[0.99] transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-black text-racing-blue uppercase tracking-widest">{EQUIPMENT_CATEGORIES.find(category => category.id === item.category)?.label}</p>
                    <h4 className="text-[15px] font-display font-black italic text-slate-900 mt-2">{item.name}</h4>
                    <p className="text-[10px] text-slate-500 font-bold mt-2">{item.fit}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[13px] font-black text-racing-red mono-data">{item.price}</p>
                    <ChevronRight className="w-4 h-4 text-slate-300 ml-auto mt-3" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (!selectedEquipmentCategory) {
      return (
        <div className="space-y-6">
          {renderBackHeader('设备', '设备区先按类型分板块：方向盘基座、踏板、排挡、手刹、座舱、显示器 / VR。点进一个板块后，再看该类设备的参数、适合人群和相关内容。', () => setPage('hub'))}

          <div className="grid grid-cols-2 gap-3">
            {EQUIPMENT_CATEGORIES.map((category) => {
              const items = EQUIPMENT_LIBRARY.filter((item) => item.category === category.id);
              const brands = Array.from(new Set(items.map((item) => item.brand))).slice(0, 3);

              return (
                <button
                  key={category.id}
                  onClick={() => {
                    setSelectedEquipmentCategory(category.id);
                    setSelectedEquipmentId(items[0]?.id || null);
                  }}
                  className="glass-morphism rounded-[1.5rem] p-2.5 border border-white/80 shadow-premium text-left active:scale-[0.98] transition-all overflow-hidden"
                >
                  <div className="relative h-20 rounded-[1.15rem] overflow-hidden bg-slate-100 border border-white/80">
                    <img src={EQUIPMENT_CATEGORY_VISUALS[category.id]} alt="" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent" />
                    <div className="absolute left-2.5 bottom-2.5 w-8 h-8 rounded-2xl bg-white/92 border border-white flex items-center justify-center shadow-sm">
                      <Shield className="w-4 h-4 text-racing-blue" />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <h3 className="text-[14px] font-display font-black italic text-slate-900 truncate">{category.label}</h3>
                    <ChevronRight className="w-4 h-4 text-slate-300 flex-none" />
                  </div>
                  <p className="text-[10px] font-bold text-slate-500 mt-2 leading-relaxed">{items.length} 款设备 · {brands.join(' / ')}</p>
                </button>
              );
            })}
          </div>

          <div className="space-y-4">
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500 px-1">品牌库</h3>
            <div className="grid grid-cols-2 gap-3">
              {brandNames.map((brand) => {
                const items = EQUIPMENT_LIBRARY.filter((item) => item.brand === brand);
                const categories = Array.from(new Set(items.map(item => EQUIPMENT_CATEGORIES.find(category => category.id === item.category)?.label || item.category)));

                return (
                  <button
                    key={brand}
                    onClick={() => setSelectedBrand(brand)}
                    className="glass-morphism rounded-[1.5rem] p-3.5 border border-white/80 shadow-premium text-left active:scale-[0.98] transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center text-[11px] font-black italic">
                        {brand.slice(0, 2).toUpperCase()}
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300" />
                    </div>
                    <h4 className="text-[14px] font-display font-black italic text-slate-900 mt-4">{brand}</h4>
                    <p className="text-[10px] font-bold text-slate-500 mt-2 leading-relaxed">{items.length} 款 · {categories.slice(0, 2).join(' / ')}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500 px-1">设备内容板块</h3>
            <div className="grid grid-cols-2 gap-3">
              {EQUIPMENT_CONTENT_BLOCKS.map((block) => (
                <button
                  key={block.title}
                  onClick={() => {
                    setActiveEquipmentBlock(block.title);
                    setSelectedEquipmentTool(block.title);
                  }}
                  className={`text-left glass-morphism rounded-[1.5rem] p-4 border shadow-premium active:scale-[0.98] transition-all ${activeEquipmentBlock === block.title ? 'border-racing-red/20 bg-racing-red/5' : 'border-white/80'}`}
                >
                  <block.icon className="w-5 h-5 text-racing-red" />
                  <h4 className="text-[13px] font-black text-slate-900 mt-4">{block.title}</h4>
                  <p className="text-[10px] font-bold text-slate-500 leading-relaxed mt-2">{block.text}</p>
                </button>
              ))}
            </div>
            <div className="glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium">
              <p className="text-[10px] font-black text-racing-blue uppercase tracking-widest">{activeEquipmentBlock}</p>
              <p className="text-[11px] font-bold text-slate-500 leading-relaxed mt-2">
                {activeEquipmentBlock === '设备库' && '当前优先展示参数、价格区间和适合人群，方便买前快速判断。'}
                {activeEquipmentBlock === '兼容性' && '当前展示设备和 PC / Xbox / PlayStation / 游戏的兼容情况。'}
                {activeEquipmentBlock === '设置分享' && '当前展示 FFB、踏板曲线和按键映射模板，可按游戏和设备类型继续细分。'}
                {activeEquipmentBlock === '装机秀' && '当前展示用户 rig 配置单，适合沉淀空间、噪音和预算经验。'}
              </p>
              {activeEquipmentBlock === '设备库' && (
                <div className="grid grid-cols-2 gap-2 mt-3">
                  {EQUIPMENT_CATEGORIES.slice(0, 4).map(category => {
                    const count = EQUIPMENT_LIBRARY.filter(item => item.category === category.id).length;

                    return (
                      <button
                        type="button"
                        key={category.id}
                        onClick={() => {
                          setSelectedEquipmentCategory(category.id);
                          setSelectedEquipmentId(EQUIPMENT_LIBRARY.find(item => item.category === category.id)?.id || null);
                        }}
                        className="rounded-2xl bg-white border border-slate-100 p-3 text-left active:scale-[0.98]"
                      >
                        <p className="text-[11px] font-black text-slate-900 truncate">{category.label}</p>
                        <p className="text-[9px] font-bold text-slate-400 mt-1">{count} 款可查</p>
                      </button>
                    );
                  })}
                </div>
              )}
              {activeEquipmentBlock === '兼容性' && (
                <div className="space-y-2 mt-3">
                  {COMPATIBILITY_ROWS.slice(0, 2).map(row => (
                    <div key={`${row.hardware}-${row.game}`} className="rounded-2xl bg-white border border-slate-100 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-[11px] font-black text-slate-900 truncate">{row.hardware}</p>
                        <span className="text-[9px] font-black text-racing-blue">{row.status}</span>
                      </div>
                      <p className="text-[9px] font-bold text-slate-400 mt-1">{row.platform} · {row.game} · {row.note}</p>
                    </div>
                  ))}
                </div>
              )}
              {activeEquipmentBlock === '设置分享' && (
                <div className="space-y-2 mt-3">
                  {SETTINGS_SHARES.map(item => (
                    <div key={item.title} className="rounded-2xl bg-white border border-slate-100 p-3">
                      <p className="text-[11px] font-black text-slate-900">{item.title}</p>
                      <p className="text-[9px] font-bold text-slate-400 leading-relaxed mt-1">{item.detail}</p>
                    </div>
                  ))}
                </div>
              )}
              {activeEquipmentBlock === '装机秀' && (
                <div className="space-y-2 mt-3">
                  {RIG_SHOWCASE.map(item => (
                    <div key={item.title} className="rounded-2xl bg-white border border-slate-100 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-[11px] font-black text-slate-900 truncate">{item.title}</p>
                        <span className="text-[9px] font-black text-racing-red">{item.likes}</span>
                      </div>
                      <p className="text-[9px] font-bold text-slate-400 mt-1">{item.user} · {item.gear}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {renderBackHeader(categoryInfo?.label || '设备', '当前只看这个设备分类的内容：设备列表、参数详情、兼容性、设置分享和买前咨询都围绕这个分类展开。', () => setSelectedEquipmentCategory(null))}

        <div className="space-y-3">
          {categoryEquipment.map((item) => (
            <button
              key={item.id}
              onClick={() => setSelectedEquipmentId(item.id)}
              className={`w-full glass-morphism rounded-[1.5rem] p-4 border shadow-premium text-left active:scale-[0.99] transition-all ${selectedEquipment.id === item.id ? 'border-racing-blue/30 bg-white/90' : 'border-white/80'}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-black text-racing-blue uppercase tracking-widest">{item.brand}</p>
                  <h4 className="text-[14px] font-display font-black italic text-slate-900 mt-2">{item.name}</h4>
                  <p className="text-[10px] text-slate-500 font-bold mt-2">{item.fit}</p>
                </div>
                <div className="text-right">
                  <p className="text-[13px] font-black text-racing-red mono-data">{item.price}</p>
                  <p className="text-[9px] text-slate-400 font-bold mt-2">{item.platform}</p>
                </div>
              </div>
            </button>
          ))}
        </div>

        {selectedEquipment && (
          <div className="glass-morphism rounded-[2rem] p-5 border border-white/80 shadow-premium">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-racing-blue uppercase tracking-widest">{selectedEquipment.brand}</p>
                <h4 className="text-[18px] font-display font-black italic text-slate-900 mt-2">{selectedEquipment.name}</h4>
              </div>
              <span className="text-[14px] font-black text-racing-red mono-data">{selectedEquipment.price}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-5">
              <button
                onClick={() => saveEquipment(selectedEquipment)}
                className={`h-11 rounded-2xl border flex items-center justify-center gap-2 text-[10px] font-black active:scale-[0.98] ${isSavedItem(`gear-${selectedEquipment.id}`) ? 'bg-racing-red/5 border-racing-red/10 text-racing-red' : 'bg-white border-slate-100 text-slate-500'}`}
              >
                <Bookmark className="w-4 h-4" />
                {isSavedItem(`gear-${selectedEquipment.id}`) ? '已收藏' : '收藏参数'}
              </button>
              <button
                onClick={() => toggleCompare(selectedEquipment.id)}
                className={`h-11 rounded-2xl border flex items-center justify-center gap-2 text-[10px] font-black active:scale-[0.98] ${compareIds.includes(selectedEquipment.id) ? 'bg-racing-blue/5 border-racing-blue/10 text-racing-blue' : 'bg-white border-slate-100 text-slate-500'}`}
              >
                <GitCompare className="w-4 h-4" />
                {compareIds.includes(selectedEquipment.id) ? '已加入对比' : '加入对比'}
              </button>
              <button
                type="button"
                onClick={() => openRoute({ view: 'community', kind: 'feedback', id: 'compose' })}
                className="h-11 rounded-2xl bg-white border border-slate-100 text-slate-500 flex items-center justify-center gap-1.5 text-[9px] font-black active:scale-[0.98]"
              >
                <MessageCircle className="w-4 h-4" />
                参数纠错
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-5">
              {Object.entries(selectedEquipment.specs).map(([key, value]) => (
                <div key={key} className="rounded-[1.25rem] bg-slate-50 border border-slate-100 p-3">
                  <p className="text-[8px] text-slate-400 font-black uppercase tracking-widest">{key}</p>
                  <p className="text-[11px] font-bold text-slate-700 mt-2">{value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {comparedEquipment.length > 0 && (
          <div className="glass-morphism rounded-[2rem] p-5 border border-white/80 shadow-premium space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-racing-blue uppercase tracking-widest">Rig Compare</p>
                <h3 className="text-[15px] font-display font-black italic text-slate-900 mt-1">设备横向对比</h3>
              </div>
              <button onClick={() => setCompareIds([])} className="text-[10px] font-black text-slate-400">清空</button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {comparedEquipment.map(item => (
                <div key={item.id} className="rounded-[1.5rem] bg-white border border-slate-100 p-4">
                  <p className="text-[9px] font-black text-racing-red uppercase tracking-widest">{item.brand}</p>
                  <h4 className="text-[12px] font-black text-slate-900 mt-2 line-clamp-2">{item.name}</h4>
                  <p className="text-[11px] font-black text-racing-blue mt-3 mono-data">{item.price}</p>
                  <div className="space-y-2 mt-3">
                    {Object.entries(item.specs).slice(0, 3).map(([key, value]) => (
                      <div key={key} className="flex items-center justify-between gap-2">
                        <span className="text-[8px] font-black text-slate-400 uppercase">{key}</span>
                        <span className="text-[9px] font-bold text-slate-600 truncate">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {comparedEquipment.length < 2 && (
              <p className="text-[10px] font-bold text-slate-400 leading-relaxed">再点一款同类设备加入对比，就能看到两套配置的关键参数差异。</p>
            )}
          </div>
        )}

        <div className="space-y-4">
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500 px-1">相关内容</h3>
          <div className="space-y-3">
            {COMPATIBILITY_ROWS.slice(0, 2).map((row) => (
              <div key={`${row.hardware}-${row.game}`} className="glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[12px] font-black text-slate-900">{row.hardware}</p>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1">{row.platform} · {row.game}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[9px] font-black ${row.status === '推荐' ? 'bg-green-50 text-green-600' : row.status === '可用' ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'}`}>{row.status}</span>
                </div>
                <p className="text-[10px] text-slate-500 font-bold mt-3">{row.note}</p>
              </div>
            ))}
            {SETTINGS_SHARES.map((item) => (
              <div key={item.title} className="glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium">
                <p className="text-[12px] font-black text-slate-900">{item.title}</p>
                <p className="text-[10px] text-slate-500 font-bold mt-2">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500 px-1">买前咨询</h3>
          <div className="flex flex-wrap gap-3">
            {PREBUY_TAGS.map((tag) => (
              <button
                key={tag}
                onClick={() => togglePrebuyTag(tag)}
                className={`px-4 py-3 rounded-full border shadow-sm text-[10px] font-black active:scale-95 transition-all ${selectedPrebuyTags.includes(tag) ? 'bg-slate-900 text-white border-slate-900' : 'bg-white border-slate-100 text-slate-500'}`}
              >
                {tag}
              </button>
            ))}
          </div>
          {selectedPrebuyTags.length > 0 && (
            <div className="glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium">
              <p className="text-[10px] font-black text-racing-red uppercase tracking-widest">咨询条件</p>
              <p className="text-[11px] font-bold text-slate-500 leading-relaxed mt-2">
                已按 {selectedPrebuyTags.join(' / ')} 生成买前筛选条件，可以直接带入社区求推荐发帖。
              </p>
              <div className="grid grid-cols-2 gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => {
                    openRoute({ view: 'community', kind: 'compose', id: selectedPrebuyTags.join(', ') });
                  }}
                  className="h-10 rounded-2xl bg-slate-900 text-white text-[10px] font-black active:scale-[0.98]"
                >
                  去社区求推荐
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPrebuyTags([])}
                  className="h-10 rounded-2xl bg-white border border-slate-100 text-slate-500 text-[10px] font-black active:scale-[0.98]"
                >
                  清空条件
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderGames = () => {
    if (!selectedGame) {
      return (
        <div className="space-y-6">
          {renderBackHeader('游戏', '先看各个模拟游戏分别适合什么玩家，再进入对应游戏详情看设置、联机和问题反馈。', () => setPage('hub'))}

          <div className="space-y-3">
            {GAMES.map((game) => (
              <button
                key={game.id}
                onClick={() => {
                  setSelectedGame(game);
                  setGameTab('newbie');
                  setSelectedGameTopic('');
                }}
                className="w-full glass-morphism rounded-[1.5rem] p-3 border border-white/80 shadow-premium text-left active:scale-[0.99] transition-all overflow-hidden"
              >
                <div className="grid grid-cols-[96px_1fr] gap-3 items-stretch">
                  <div className="relative rounded-[1.1rem] overflow-hidden bg-slate-100 border border-white/80 min-h-[104px]">
                    <img src={GAME_VISUALS[game.name]} alt="" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 to-transparent" />
                    <Gamepad2 className="absolute left-2.5 bottom-2.5 w-4 h-4 text-white" />
                  </div>
                  <div className="min-w-0 py-1">
                    <h4 className="text-[15px] font-display font-black italic text-slate-900 truncate">{game.name}</h4>
                    <p className="text-[10px] text-slate-500 font-bold mt-2 leading-relaxed">{game.summary}</p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {game.highlights.slice(0, 2).map(item => (
                        <span key={item} className="px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-[8px] font-black text-slate-500">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-[10px] text-slate-500 font-bold mt-3 line-clamp-2 leading-relaxed">{game.intro}</p>
              </button>
            ))}
          </div>
        </div>
      );
    }

    const tabConfig = [
      { id: 'newbie', label: '新手', icon: BookOpen },
      { id: 'settings', label: '设置', icon: Settings2 },
      { id: 'mods', label: 'MOD', icon: Wrench },
      { id: 'online', label: '联机', icon: Users },
      { id: 'support', label: '问题反馈', icon: FileText }
    ] as const;

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSelectedGame(null)}
            className="w-11 h-11 rounded-2xl bg-white border border-slate-100 shadow-premium flex items-center justify-center active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5 text-slate-500" />
          </button>
          <div>
            <p className="text-[10px] font-black text-racing-blue uppercase tracking-[0.25em]">Game Community</p>
            <h2 className="text-xl font-display font-black italic text-slate-900 mt-0.5">{selectedGame.name}</h2>
          </div>
        </div>

        <div className="glass-morphism rounded-[1.75rem] p-3 border border-white/80 overflow-hidden">
          <div className="h-32 rounded-[1.35rem] overflow-hidden bg-slate-100 border border-white/80 relative">
            <img src={GAME_VISUALS[selectedGame.name]} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
            <div className="absolute left-4 bottom-4 right-4 flex items-end justify-between gap-3">
              <div>
                <p className="text-[9px] font-black text-white/70 uppercase tracking-widest">Game Profile</p>
                <h3 className="text-lg font-display font-black italic text-white">{selectedGame.name}</h3>
              </div>
              <span className="rounded-full bg-white/15 border border-white/20 px-3 py-1 text-[8px] font-black text-white backdrop-blur">
                {selectedGame.highlights[0]}
              </span>
            </div>
          </div>
          <p className="text-[12px] font-bold text-slate-500 leading-relaxed mt-3 px-1">{selectedGame.intro}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => toggleFavoriteGame(selectedGame.name)}
            className={`h-12 rounded-2xl border flex items-center justify-center gap-2 text-[10px] font-black active:scale-[0.98] ${userProfile.favoriteGames.includes(selectedGame.name) ? 'bg-racing-red/5 border-racing-red/10 text-racing-red' : 'bg-white border-slate-100 text-slate-500'}`}
          >
            <Star className="w-4 h-4" />
            {userProfile.favoriteGames.includes(selectedGame.name) ? '已在常玩' : '加入常玩'}
          </button>
          <button
            onClick={() => {
              toggleSavedItem({
                id: `game-${selectedGame.id}`,
                title: selectedGame.name,
                type: 'gear',
                meta: selectedGame.summary
              });
              showSimToast(isSavedItem(`game-${selectedGame.id}`) ? '已取消收藏游戏' : '已收藏游戏页');
            }}
            className={`h-12 rounded-2xl border flex items-center justify-center gap-2 text-[10px] font-black active:scale-[0.98] ${isSavedItem(`game-${selectedGame.id}`) ? 'bg-racing-blue/5 border-racing-blue/10 text-racing-blue' : 'bg-white border-slate-100 text-slate-500'}`}
          >
            <Bookmark className="w-4 h-4" />
            {isSavedItem(`game-${selectedGame.id}`) ? '已收藏' : '收藏游戏'}
          </button>
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar -mx-1 px-1">
          {tabConfig.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setGameTab(tab.id)}
              className={`px-4 py-3 rounded-full border flex items-center gap-2 text-[10px] font-black whitespace-nowrap transition-all ${gameTab === tab.id ? 'bg-slate-900 text-white border-slate-900 shadow-xl' : 'bg-white text-slate-500 border-slate-100 shadow-sm'}`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {selectedGame.tabs[gameTab].map((item) => (
            <div key={item} className="glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium">
              <p className="text-[12px] font-bold text-slate-700 leading-relaxed">{item}</p>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">设置模板</h3>
            <span className="text-[10px] font-bold text-slate-400">入门 / 进阶 / 竞技</span>
          </div>
          <div className="space-y-3">
            {[
              { title: `${selectedGame.name} 入门预设`, meta: '方向盘锁角、FFB、踏板死区统一打包' },
              { title: `${selectedGame.name} 联机预设`, meta: '更稳定的视角、HUD、按键和比赛流程设置' },
              { title: `${selectedGame.name} 竞技预设`, meta: '适合热圈、排位和联赛复盘的参数结构' },
            ].map(template => (
              <div key={template.title} className="glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h4 className="text-[12px] font-black text-slate-900">{template.title}</h4>
                    <p className="text-[10px] font-bold text-slate-500 leading-relaxed mt-2">{template.meta}</p>
                  </div>
                  <button
                    onClick={() => {
                      toggleSavedItem({
                        id: `setup-${selectedGame.id}-${template.title}`,
                        title: template.title,
                        type: 'gear',
                        meta: template.meta
                      });
                      showSimToast('设置模板已同步到收藏');
                    }}
                    className="w-11 h-11 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-racing-blue flex-none active:scale-95"
                    aria-label="保存设置模板"
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500 px-1">热门方向</h3>
          <div className="flex flex-wrap gap-3">
            {selectedGame.highlights.map((item) => (
              <button
                key={item}
                onClick={() => setSelectedGameTopic(selectedGameTopic === item ? '' : item)}
                className={`px-4 py-3 rounded-full border shadow-sm text-[10px] font-black active:scale-95 transition-all ${selectedGameTopic === item ? 'bg-slate-900 text-white border-slate-900' : 'bg-white border-slate-100 text-slate-500'}`}
              >
                {item}
              </button>
            ))}
          </div>
          {selectedGameTopic && (
            <div className="glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium">
              <p className="text-[10px] font-black text-racing-blue uppercase tracking-widest">{selectedGameTopic}</p>
              <p className="text-[11px] font-bold text-slate-500 leading-relaxed mt-2">
                已按这个方向收敛内容：推荐服务器、设置模板和问题反馈会优先围绕该主题展示。
              </p>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500 px-1">推荐联机</h3>
          <div className="space-y-3">
            {selectedGame.servers.map((item) => (
              <button
                key={item}
                onClick={() => toggleServerJoin(item)}
                className={`w-full text-left glass-morphism rounded-[1.5rem] p-4 border shadow-premium flex items-center justify-between active:scale-[0.99] transition-all ${joinedServers.includes(item) ? 'border-racing-blue/20 bg-racing-blue/5' : 'border-white/80'}`}
              >
                <div>
                  <p className="text-[12px] font-black text-slate-900">{item}</p>
                  <p className="text-[10px] text-slate-500 font-bold mt-2">{joinedServers.includes(item) ? '已关注，会出现在活动提醒里。' : '服务器信息、活动时间和入门建议集中在这里。'}</p>
                </div>
                <ArrowUpRight className={`w-4 h-4 flex-none ${joinedServers.includes(item) ? 'text-racing-blue' : 'text-slate-300'}`} />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderActivities = () => (
    <div className="space-y-6">
      {renderBackHeader('活动', '把热门活动、社区比赛、练习赛和车队招募放在一起，不再把热门圈速放在这里。', () => setPage('hub'))}

      <div className="space-y-3">
        {ACTIVITY_BOARDS.map((item, index) => (
          <div key={item.title} className="glass-morphism rounded-[1.5rem] p-3 border border-white/80 shadow-premium">
            <div className="grid grid-cols-[92px_1fr] gap-3 items-stretch">
              <div className="relative rounded-[1.1rem] overflow-hidden bg-slate-100 border border-white/80">
                <img src={ACTIVITY_VISUALS[index % ACTIVITY_VISUALS.length]} alt="" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 to-transparent" />
                <Calendar className="absolute left-2.5 bottom-2.5 w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <h4 className="text-[13px] font-black text-slate-900 truncate">{item.title}</h4>
                <p className="text-[10px] text-slate-500 font-bold mt-1 leading-relaxed">{item.subtitle}</p>
                <p className="text-[10px] font-black text-racing-blue mt-2">{item.meta}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleActivityJoin(item.title)}
              className={`mt-4 w-full rounded-xl py-2 text-[10px] font-black border active:scale-[0.98] ${joinedActivities.includes(item.title) ? 'bg-racing-red text-white border-racing-red' : 'bg-white text-slate-500 border-slate-100'}`}
            >
              {joinedActivities.includes(item.title) ? '已报名' : '报名'}
            </button>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500 px-1">车队招募</h3>
        <div className="space-y-3">
          {LEAGUE_RECRUITMENTS.map((team) => (
            <div key={team.team} className="glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[12px] font-black text-slate-900">{team.team}</p>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1">{team.game} · {team.need}</p>
                </div>
                <Users className="w-4 h-4 text-slate-300" />
              </div>
              <p className="text-[10px] text-slate-500 font-bold mt-3">{team.note}</p>
              <button
                onClick={() => toggleTeamApply(team.team)}
                className={`mt-4 w-full rounded-xl py-2.5 text-[10px] font-black border active:scale-[0.98] ${appliedTeams.includes(team.team) ? 'bg-racing-blue text-white border-racing-blue' : 'bg-white text-slate-500 border-slate-100'}`}
              >
                {appliedTeams.includes(team.team) ? '已申请' : '申请加入'}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-morphism rounded-[2rem] p-5 border border-white/80 shadow-premium">
        <p className="text-[10px] font-black text-racing-blue uppercase tracking-widest">社区比赛</p>
        <h4 className="text-[16px] font-display font-black italic text-slate-900 mt-3">固定时间、固定组合、固定讨论帖，比单纯圈速榜更容易带回流。</h4>
        <p className="text-[10px] text-slate-500 font-bold leading-relaxed mt-3">
          报名状态、比赛成绩卡和赛后战报都集中在活动页里沉淀。
        </p>
      </div>
    </div>
  );

  const renderProfile = () => (
    <div className="space-y-6">
      {renderBackHeader('我的', '把个人设备、常玩游戏、最好成绩和所属车队做成一个车库页，而不是普通资料页。', () => setPage('hub'))}

      <div className="glass-morphism rounded-[1.75rem] p-4 border border-white/80 shadow-premium">
        <div className="flex items-center gap-3">
          <img src={userProfile.avatar} alt="" className="w-12 h-12 rounded-2xl bg-slate-100 border border-white object-cover shadow-sm" />
          <div className="min-w-0">
            <p className="text-[10px] font-black text-racing-blue uppercase tracking-widest">{userProfile.level}</p>
            <h3 className="text-lg font-display font-black italic text-slate-900 mt-1 truncate">{userProfile.name}</h3>
          </div>
        </div>
        <p className="text-[10px] text-slate-500 font-bold mt-3">所属车队：{userProfile.team}</p>
        <p className="text-[10px] text-slate-500 font-bold mt-1">最好成绩：{userProfile.bestLap}</p>
        <button
          onClick={() => setView('profile')}
          className="mt-4 w-full rounded-2xl bg-slate-900 text-white h-11 text-[10px] font-black active:scale-[0.98]"
        >
          编辑个人主页
        </button>
      </div>

      <div className="space-y-4">
        <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500 px-1">个人车库</h3>
        <div className="space-y-3">
          {userProfile.rig.map((item) => (
            <div key={item} className="glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Wrench className="w-4 h-4 text-racing-blue" />
                <span className="text-[12px] font-black text-slate-900">{item}</span>
              </div>
              <Check className="w-4 h-4 text-green-500" />
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium">
          <Monitor className="w-5 h-5 text-racing-red" />
          <h4 className="text-[13px] font-black text-slate-900 mt-4">常玩游戏</h4>
          <p className="text-[10px] text-slate-500 font-bold leading-relaxed mt-2">{userProfile.favoriteGames.join(' · ')}</p>
        </div>
        <div className="glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium">
          <Gauge className="w-5 h-5 text-racing-blue" />
          <h4 className="text-[13px] font-black text-slate-900 mt-4">收藏内容</h4>
          <p className="text-[10px] text-slate-500 font-bold leading-relaxed mt-2">{savedItems.length} 项收藏，新闻、赛事、设备和帖子统一管理</p>
        </div>
      </div>
    </div>
  );

  const renderCurrentPage = () => {
    if (page === 'hub') return renderHub();
    if (page === 'equipment') return renderEquipment();
    if (page === 'games') return renderGames();
    if (page === 'activities') return renderActivities();
    return renderProfile();
  };

  return (
    <div className="space-y-6 pb-10">
      {simToast && (
        <div className="rounded-2xl bg-slate-900 text-white px-4 py-3 text-[11px] font-black flex items-center gap-2 shadow-xl">
          <Check className="w-4 h-4 text-green-400" />
          {simToast}
        </div>
      )}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${page}-${selectedGame?.id || 'root'}-${gameTab}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="space-y-6"
        >
          {renderCurrentPage()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function MiniSimStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white border border-slate-100 p-3">
      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
      <p className="mt-2 text-[11px] font-black text-slate-900 mono-data truncate">{value}</p>
    </div>
  );
}
