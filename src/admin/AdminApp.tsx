import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Bell,
  BookOpen,
  Boxes,
  CheckCircle2,
  Cloud,
  Database,
  Flag,
  Gamepad2,
  Gauge,
  Home,
  Map,
  MessageSquare,
  MonitorCog,
  Newspaper,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  ShieldAlert,
  Tags,
  Trash2,
  Trophy,
  UserRound,
  Wrench,
  X,
} from 'lucide-react';
import {
  adminApi,
  API_BASE,
  CommentDto,
  ContentDto,
  ContentUpsertRequest,
  ExternalProviders,
  FeedbackDto,
  InteractionDto,
  NotificationPayload,
  ProfileDto,
} from './AdminApi';

type AdminSection = 'dashboard' | 'content' | 'motorsport' | 'sim' | 'community' | 'feedback' | 'external' | 'users';
type LoadState = 'idle' | 'loading' | 'ready' | 'error';

type DraftState = Omit<ContentUpsertRequest, 'data' | 'tags'> & {
  tagsText: string;
  dataText: string;
};

interface AdminData {
  health?: { status: string; service: string; time: string };
  content: Record<string, ContentDto[]>;
  feedback: FeedbackDto[];
  reports: InteractionDto[];
  profile?: ProfileDto;
  notifications?: NotificationPayload;
  providers?: ExternalProviders;
}

const emptyData: AdminData = {
  content: {},
  feedback: [],
  reports: [],
};

const contentKindLabels: Record<string, string> = {
  NEWS: '新闻',
  ANALYSIS: '深度分析',
  INTERVIEW: '采访',
  VIDEO: '视频',
  PHOTO_GALLERY: '图片库',
  MEDIA: '媒体合集',
  SERIES: '赛事系列',
  RACE: '赛事/分站',
  CIRCUIT: '赛道库',
  TEAM: '车队库',
  DRIVER: '车手库',
  ENTITY: '主关注实体',
  STANDING: '积分榜',
  RACE_RESULT: '正赛结果',
  QUALIFYING_RESULT: '排位结果',
  LAP_TIME: '圈速数据',
  PIT_STOP: '进站数据',
  LIVE_TEXT: '文字直播',
  LIVE_SESSION: '实时会话',
  TELEMETRY_SNAPSHOT: '遥测快照',
  WEATHER_SNAPSHOT: '天气快照',
  RACE_CONTROL: '赛会控制',
  TEAM_RADIO: '车队语音',
  DRIVER_RATING: '车手评分',
  EQUIPMENT_TYPE: '设备类型',
  EQUIPMENT_BRAND: '设备品牌',
  EQUIPMENT: '设备库',
  GAME_CATEGORY: '游戏分类',
  GAME: '游戏库',
  TRACK: '模拟赛道',
  CAR: '模拟车辆',
  SETUP_TEMPLATE: '设置模板',
  SETUP_SHARE: '设置分享',
  COMPATIBILITY: '兼容性库',
  RIG_SHOWCASE: '装机秀',
  SIM_ACTIVITY: '模拟活动',
  LEAGUE: '线上联赛',
  TEAM_RECRUIT: '车队招募',
  SECOND_HAND: '二手交易',
  BUYING_GUIDE: '买前咨询',
  LAP_CHALLENGE: '圈速挑战',
  POST: '社区帖子',
};

const contentKinds = Object.keys(contentKindLabels);

const navItems: Array<{ id: AdminSection; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: '工作台', icon: Home },
  { id: 'content', label: '内容运营', icon: Newspaper },
  { id: 'motorsport', label: '赛车资料库', icon: Trophy },
  { id: 'sim', label: '模拟资料库', icon: MonitorCog },
  { id: 'community', label: '社区审核', icon: MessageSquare },
  { id: 'feedback', label: '反馈共创', icon: ShieldAlert },
  { id: 'external', label: '外部数据', icon: Cloud },
  { id: 'users', label: '用户与通知', icon: UserRound },
];

const contentGroups = {
  content: ['NEWS', 'ANALYSIS', 'INTERVIEW', 'VIDEO', 'PHOTO_GALLERY', 'MEDIA'],
  motorsport: [
    'SERIES',
    'RACE',
    'CIRCUIT',
    'TEAM',
    'DRIVER',
    'STANDING',
    'RACE_RESULT',
    'QUALIFYING_RESULT',
    'LAP_TIME',
    'PIT_STOP',
    'LIVE_TEXT',
    'LIVE_SESSION',
    'TELEMETRY_SNAPSHOT',
    'WEATHER_SNAPSHOT',
    'RACE_CONTROL',
    'TEAM_RADIO',
    'DRIVER_RATING',
    'ENTITY',
  ],
  sim: [
    'EQUIPMENT_TYPE',
    'EQUIPMENT_BRAND',
    'EQUIPMENT',
    'GAME_CATEGORY',
    'GAME',
    'TRACK',
    'CAR',
    'SETUP_TEMPLATE',
    'SETUP_SHARE',
    'COMPATIBILITY',
    'RIG_SHOWCASE',
    'SIM_ACTIVITY',
    'LEAGUE',
    'TEAM_RECRUIT',
    'SECOND_HAND',
    'BUYING_GUIDE',
    'LAP_CHALLENGE',
  ],
} as const;

const groupHints: Record<string, string> = {
  NEWS: '维护普通新闻、快讯、赛前信息、设备资讯和推荐阅读。',
  ANALYSIS: '维护技术解析、数据趋势、赛后复盘、战术策略和长文专题。',
  INTERVIEW: '维护车手、车队负责人、工程师、博主和模拟玩家采访。',
  VIDEO: '维护赛车视频、采访短片、赛后回顾、设备视频和筛选字段。',
  PHOTO_GALLERY: '维护赛事高清图集、按日期/分站整理的图库和照片数量。',
  SERIES: '维护 F1、MotoGP、WEC、NASCAR、IndyCar 等赛事系列。',
  RACE: '维护分站、赛程、场次、状态、直播摘要和结果关联。',
  CIRCUIT: '维护赛道长度、弯角、圈数、DRS、纪录、国家和时区。',
  TEAM: '维护车队标志、赛车型号、引擎、车手阵容、总部和颜色。',
  DRIVER: '维护车手头像、号码、国籍、生日、车队、合同和评分。',
  STANDING: '维护年度车手积分、车队积分和历史赛季排名。',
  RACE_RESULT: '维护每站正赛结果、积分、退赛原因、平均速度和底盘/引擎字段。',
  QUALIFYING_RESULT: '维护排位、冲刺排位、冲刺赛结果和分节成绩。',
  LAP_TIME: '维护圈速、最快圈、分段、辅助字段和外部圈速快照。',
  PIT_STOP: '维护进站次数、进站用时、轮胎历史和 stint 信息。',
  LIVE_TEXT: '维护逐圈文字直播、事件、事故、超车、调查和无线电摘录。',
  LIVE_SESSION: '维护当前/历史 session_key、meeting_key、场次状态和同步信息。',
  TELEMETRY_SNAPSHOT: '从 OpenF1 同步速度、油门、刹车、RPM、挡位、位置等快照。',
  WEATHER_SNAPSHOT: '从 OpenF1 同步赛道温度、气温、湿度、风和雨量。',
  RACE_CONTROL: '从 OpenF1 同步旗语、安全车、事故和赛会消息。',
  TEAM_RADIO: '从 OpenF1 同步车队语音索引和音频地址。',
  DRIVER_RATING: '维护用户车手评分榜、评分人数和赛后互动结果。',
  EQUIPMENT_TYPE: '维护方向盘基座、踏板、排挡、手刹、座舱、显示器/VR 等类型。',
  EQUIPMENT_BRAND: '维护 Moza、Simagic、Fanatec、Asetek 等品牌资料和产品线。',
  EQUIPMENT: '维护设备参数、价格、兼容平台、优缺点和适合人群。',
  GAME_CATEGORY: '维护 GT、方程式、拉力、漂移、卡丁等游戏分类。',
  GAME: '维护 ACC、iRacing、LMU、rFactor 2、EA WRC 等游戏资料。',
  TRACK: '维护模拟游戏里的赛道条目、版本、适配游戏和常用车辆。',
  CAR: '维护模拟游戏里的车型、组别、驱动形式、BoP 和常用设置。',
  SETUP_TEMPLATE: '维护入门/进阶/竞技设置模板、FFB、踏板曲线和按键映射。',
  SETUP_SHARE: '维护用户上传的结构化调校、适配赛道、车型和版本。',
  COMPATIBILITY: '维护设备与平台/游戏的兼容状态、驱动版本和注意事项。',
  RIG_SHOWCASE: '维护玩家装机秀、完整配置单、空间、预算和图片。',
  SIM_ACTIVITY: '维护模拟活动、每日挑战、练习赛和社区比赛。',
  LEAGUE: '维护线上联赛、报名规则、赛历、车组、积分和战报模板。',
  TEAM_RECRUIT: '维护模拟车队主页、招募条件、内部排行榜和约赛入口。',
  SECOND_HAND: '维护二手交易条目、验货字段、价格区间和交易状态。',
  BUYING_GUIDE: '维护预算、空间、噪音、平台需求等买前咨询模板。',
  LAP_CHALLENGE: '维护每日热圈挑战、游戏、赛道、车型、辅助开关和榜单。',
};

function toDraft(kind: string, item?: ContentDto): DraftState {
  return {
    id: item?.id || '',
    kind: item?.kind || kind,
    title: item?.title || '',
    subtitle: item?.subtitle || '',
    body: item?.body || '',
    category: item?.category || '',
    source: item?.source || '',
    status: item?.status || defaultStatus(kind),
    seriesId: item?.seriesId || '',
    imageUrl: item?.imageUrl || '',
    sortOrder: item?.sortOrder || 0,
    tagsText: item?.tags?.join(', ') || '',
    dataText: JSON.stringify(item?.data || defaultData(kind), null, 2),
  };
}

function defaultStatus(kind: string) {
  if (kind === 'NEWS' || kind === 'MEDIA' || kind === 'POST') return 'published';
  if (kind === 'RACE') return 'UPCOMING';
  return 'active';
}

function defaultData(kind: string) {
  switch (kind) {
    case 'CIRCUIT':
      return { country: '', lengthKm: 0, corners: 0, raceLaps: 0, drsZones: 0, lapRecord: '' };
    case 'TEAM':
      return { country: '', base: '', drivers: [], car: '', engine: '', color: '#E11D48' };
    case 'DRIVER':
      return { number: '', country: '', team: '', dateOfBirth: '', championships: 0 };
    case 'EQUIPMENT':
      return { brand: '', price: '', platform: '', specs: {}, pros: [], cons: [], suitableFor: [] };
    case 'GAME':
      return { platforms: [], tags: [], beginnerTips: [], servers: [] };
    case 'RACE':
      return { circuitId: '', startTime: '', localTime: '', sessions: [], ticketsUrl: '', live: false };
    case 'STANDING':
      return { year: new Date().getFullYear(), tableType: 'drivers', rows: [] };
    case 'RACE_RESULT':
      return { season: '', round: '', raceName: '', session: 'race', rows: [] };
    case 'QUALIFYING_RESULT':
      return { season: '', round: '', raceName: '', rows: [] };
    case 'LAP_TIME':
      return { provider: '', sessionKey: '', rows: [], filters: { game: '', track: '', car: '', assists: '' } };
    case 'PIT_STOP':
      return { provider: '', season: '', round: '', rows: [] };
    case 'LIVE_TEXT':
      return { provider: '', updates: [] };
    case 'LIVE_SESSION':
      return { provider: 'OpenF1', meetingKey: '', sessionKey: '', sessionName: '', status: '' };
    case 'TELEMETRY_SNAPSHOT':
      return { provider: 'OpenF1', endpoint: '', params: {}, rows: [] };
    case 'WEATHER_SNAPSHOT':
      return { provider: 'OpenF1', rows: [] };
    case 'RACE_CONTROL':
      return { provider: 'OpenF1', messages: [] };
    case 'TEAM_RADIO':
      return { provider: 'OpenF1', clips: [] };
    case 'DRIVER_RATING':
      return { raceId: '', rows: [], voteCount: 0 };
    case 'VIDEO':
      return { duration: '', filters: ['Driver', 'Team', 'Event', 'Location', 'Date'], videoUrl: '' };
    case 'PHOTO_GALLERY':
      return { photoCount: 0, event: '', photos: [] };
    case 'EQUIPMENT_TYPE':
      return { specFields: [], buyerQuestions: [], categories: [] };
    case 'EQUIPMENT_BRAND':
      return { country: '', website: '', productLines: [], priceBand: '' };
    case 'GAME_CATEGORY':
      return { commonTags: [], recommendedDevices: [] };
    case 'TRACK':
      return { gameIds: [], country: '', lengthKm: 0, layouts: [], commonCars: [] };
    case 'CAR':
      return { gameIds: [], className: '', drivetrain: '', power: '', assists: [] };
    case 'SETUP_TEMPLATE':
    case 'SETUP_SHARE':
      return { gameId: '', trackId: '', carId: '', level: '入门', values: {}, notes: [] };
    case 'COMPATIBILITY':
      return { equipmentId: '', gameId: '', platform: '', status: '', driverVersion: '', notes: '' };
    case 'RIG_SHOWCASE':
      return { owner: '', parts: [], budget: '', space: '', photos: [] };
    case 'SIM_ACTIVITY':
    case 'LEAGUE':
    case 'LAP_CHALLENGE':
      return { gameId: '', track: '', carClass: '', startTime: '', slots: 0, joined: 0, rules: [] };
    case 'TEAM_RECRUIT':
      return { teamName: '', gameIds: [], requirements: [], contact: '', slots: 0 };
    case 'SECOND_HAND':
      return { equipmentId: '', price: '', location: '', condition: '', status: 'open', checklist: [] };
    case 'BUYING_GUIDE':
      return { budget: '', space: '', noise: '', platform: '', recommendations: [] };
    default:
      return {};
  }
}

function parseDraft(draft: DraftState): ContentUpsertRequest {
  let parsedData: unknown = {};
  try {
    parsedData = draft.dataText.trim() ? JSON.parse(draft.dataText) : {};
  } catch {
    throw new Error('扩展数据 JSON 格式不正确');
  }

  return {
    id: draft.id?.trim() || undefined,
    kind: draft.kind.trim(),
    title: draft.title.trim(),
    subtitle: draft.subtitle?.trim() || undefined,
    body: draft.body?.trim() || undefined,
    category: draft.category?.trim() || undefined,
    source: draft.source?.trim() || undefined,
    status: draft.status?.trim() || undefined,
    seriesId: draft.seriesId?.trim() || undefined,
    imageUrl: draft.imageUrl?.trim() || undefined,
    sortOrder: Number(draft.sortOrder) || 0,
    tags: draft.tagsText.split(',').map(tag => tag.trim()).filter(Boolean),
    data: parsedData,
  };
}

function formatTime(value?: string) {
  if (!value) return '-';
  return new Intl.DateTimeFormat('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(value));
}

function statusClass(status?: string | null) {
  const value = (status || '').toLowerCase();
  if (['live', 'open', 'published', 'active', 'shipped', 'verified'].includes(value)) return 'bg-emerald-50 text-emerald-700 border-emerald-100';
  if (['building', 'reviewing', 'received', 'upcoming'].includes(value)) return 'bg-amber-50 text-amber-700 border-amber-100';
  return 'bg-slate-100 text-slate-600 border-slate-200';
}

function Pill({ children, status }: { children: React.ReactNode; status?: string | null }) {
  return <span className={`inline-flex items-center rounded-md border px-2 py-1 text-[11px] font-semibold ${statusClass(status)}`}>{children}</span>;
}

function SectionHeader({ title, desc, action }: { title: string; desc: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="text-xl font-bold text-slate-950">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{desc}</p>
      </div>
      {action}
    </div>
  );
}

function StatCard({ label, value, hint, icon: Icon }: { label: string; value: number | string; hint: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold text-slate-950">{value}</p>
          <p className="mt-1 text-xs text-slate-500">{hint}</p>
        </div>
        <div className="grid h-10 w-10 place-items-center rounded-lg bg-slate-950 text-white">
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

function DataTable({
  items,
  onEdit,
  onDelete,
  onOpen,
}: {
  items: ContentDto[];
  onEdit: (item: ContentDto) => void;
  onDelete: (item: ContentDto) => void;
  onOpen: (item: ContentDto) => void;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr className="text-left text-xs font-semibold uppercase text-slate-500">
              <th className="px-4 py-3">标题</th>
              <th className="px-4 py-3">类型</th>
              <th className="px-4 py-3">状态</th>
              <th className="px-4 py-3">分类/来源</th>
              <th className="px-4 py-3">更新时间</th>
              <th className="px-4 py-3 text-right">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map(item => (
              <tr key={item.id} className="hover:bg-slate-50">
                <td className="max-w-[360px] px-4 py-3">
                  <button className="block text-left font-semibold text-slate-950 hover:text-rose-600" onClick={() => onOpen(item)}>{item.title}</button>
                  <p className="mt-1 truncate text-xs text-slate-500">{item.subtitle || item.id}</p>
                </td>
                <td className="px-4 py-3 text-slate-600">{contentKindLabels[item.kind] || item.kind}</td>
                <td className="px-4 py-3"><Pill status={item.status}>{item.status || '-'}</Pill></td>
                <td className="px-4 py-3 text-slate-600">{item.category || item.source || '-'}</td>
                <td className="px-4 py-3 text-slate-500">{formatTime(item.updatedAt || item.createdAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <button className="rounded-md border border-slate-200 p-2 text-slate-600 hover:border-slate-300 hover:bg-white" onClick={() => onEdit(item)} aria-label="编辑">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button className="rounded-md border border-rose-100 p-2 text-rose-600 hover:bg-rose-50" onClick={() => onDelete(item)} aria-label="删除">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td className="px-4 py-12 text-center text-slate-500" colSpan={6}>暂无数据</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ContentEditor({
  draft,
  setDraft,
  onClose,
  onSave,
  saving,
}: {
  draft: DraftState | null;
  setDraft: (draft: DraftState) => void;
  onClose: () => void;
  onSave: () => void;
  saving: boolean;
}) {
  if (!draft) return null;
  const update = (patch: Partial<DraftState>) => setDraft({ ...draft, ...patch });

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 p-0 sm:items-center sm:p-6">
      <div className="max-h-[94vh] w-full max-w-5xl overflow-hidden rounded-t-xl bg-white shadow-2xl sm:rounded-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h3 className="text-lg font-bold text-slate-950">{draft.id ? '编辑资料' : '新增资料'}</h3>
            <p className="text-xs text-slate-500">所有字段会写入 Java 后端内容库，扩展数据用于参数、阵容、赛道、遥测摘要等结构化内容。</p>
          </div>
          <button className="rounded-md p-2 text-slate-500 hover:bg-slate-100" onClick={onClose} aria-label="关闭">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[calc(94vh-132px)] overflow-y-auto px-5 py-5">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">内容 ID
              <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" value={draft.id} onChange={event => update({ id: event.target.value })} placeholder="留空则自动生成" />
            </label>
            <label className="text-sm font-medium text-slate-700">内容类型
              <select className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" value={draft.kind} onChange={event => update({ kind: event.target.value, dataText: JSON.stringify(defaultData(event.target.value), null, 2) })}>
                {contentKinds.map(kind => <option key={kind} value={kind}>{contentKindLabels[kind]}</option>)}
              </select>
            </label>
            <label className="md:col-span-2 text-sm font-medium text-slate-700">标题
              <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" value={draft.title} onChange={event => update({ title: event.target.value })} />
            </label>
            <label className="md:col-span-2 text-sm font-medium text-slate-700">副标题
              <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" value={draft.subtitle} onChange={event => update({ subtitle: event.target.value })} />
            </label>
            <label className="text-sm font-medium text-slate-700">分类
              <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" value={draft.category} onChange={event => update({ category: event.target.value })} />
            </label>
            <label className="text-sm font-medium text-slate-700">来源/品牌/赛事
              <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" value={draft.source} onChange={event => update({ source: event.target.value })} />
            </label>
            <label className="text-sm font-medium text-slate-700">状态
              <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" value={draft.status} onChange={event => update({ status: event.target.value })} placeholder="active / published / LIVE / UPCOMING" />
            </label>
            <label className="text-sm font-medium text-slate-700">赛事系列 ID
              <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" value={draft.seriesId} onChange={event => update({ seriesId: event.target.value })} placeholder="f1 / wec / motogp" />
            </label>
            <label className="md:col-span-2 text-sm font-medium text-slate-700">图片地址
              <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" value={draft.imageUrl} onChange={event => update({ imageUrl: event.target.value })} />
            </label>
            <label className="md:col-span-2 text-sm font-medium text-slate-700">标签，英文逗号分隔
              <input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" value={draft.tagsText} onChange={event => update({ tagsText: event.target.value })} />
            </label>
            <label className="md:col-span-2 text-sm font-medium text-slate-700">正文/说明
              <textarea className="mt-1 min-h-28 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" value={draft.body} onChange={event => update({ body: event.target.value })} />
            </label>
            <label className="md:col-span-2 text-sm font-medium text-slate-700">结构化扩展数据 JSON
              <textarea className="mt-1 min-h-48 w-full rounded-lg border border-slate-200 bg-slate-950 px-3 py-2 font-mono text-xs text-slate-100 outline-none focus:border-slate-400" value={draft.dataText} onChange={event => update({ dataText: event.target.value })} />
            </label>
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-5 py-4">
          <button className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50" onClick={onClose}>取消</button>
          <button className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60" onClick={onSave} disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? '保存中' : '保存'}
          </button>
        </div>
      </div>
    </div>
  );
}

function DetailDrawer({ item, onClose }: { item: ContentDto | null; onClose: () => void }) {
  if (!item) return null;
  return (
    <div className="fixed inset-y-0 right-0 z-40 w-full max-w-md border-l border-slate-200 bg-white shadow-2xl">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div>
          <p className="text-xs font-semibold text-slate-500">{contentKindLabels[item.kind] || item.kind}</p>
          <h3 className="line-clamp-1 text-lg font-bold text-slate-950">{item.title}</h3>
        </div>
        <button className="rounded-md p-2 text-slate-500 hover:bg-slate-100" onClick={onClose} aria-label="关闭详情"><X className="h-5 w-5" /></button>
      </div>
      <div className="h-[calc(100vh-73px)] overflow-y-auto p-5">
        {item.imageUrl && <img src={item.imageUrl} alt="" className="mb-4 aspect-video w-full rounded-lg object-cover" />}
        <div className="space-y-4 text-sm">
          <div><p className="font-semibold text-slate-700">说明</p><p className="mt-1 text-slate-600">{item.subtitle || item.body || '暂无说明'}</p></div>
          <div className="flex flex-wrap gap-2">{item.tags.map(tag => <span key={tag} className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">{tag}</span>)}</div>
          <div><p className="font-semibold text-slate-700">扩展数据</p><pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-3 text-xs text-slate-100">{JSON.stringify(item.data, null, 2)}</pre></div>
        </div>
      </div>
    </div>
  );
}

function LibraryManager({
  title,
  desc,
  groups,
  data,
  onAdd,
  onEdit,
  onDelete,
  onOpen,
}: {
  title: string;
  desc: string;
  groups: readonly string[];
  data: AdminData;
  onAdd: (kind: string) => void;
  onEdit: (item: ContentDto) => void;
  onDelete: (item: ContentDto) => void;
  onOpen: (item: ContentDto) => void;
}) {
  const [activeKind, setActiveKind] = useState(groups[0]);
  const [keyword, setKeyword] = useState('');
  useEffect(() => {
    if (!groups.includes(activeKind)) setActiveKind(groups[0]);
  }, [activeKind, groups]);
  const items = data.content[activeKind] || [];
  const filtered = useMemo(() => {
    const value = keyword.trim().toLowerCase();
    if (!value) return items;
    return items.filter(item => [item.title, item.subtitle, item.category, item.source, item.status, item.id, item.tags.join(' ')].join(' ').toLowerCase().includes(value));
  }, [items, keyword]);
  const quickCreate = groups.includes('EQUIPMENT')
    ? [
      { kind: 'EQUIPMENT_TYPE', label: '新增设备类型', desc: '方向盘基座、踏板、排挡、手刹、座舱、显示器/VR' },
      { kind: 'EQUIPMENT_BRAND', label: '新增设备品牌', desc: '品牌国家、官网、产品线、价格带和售后备注' },
      { kind: 'EQUIPMENT', label: '新增具体设备', desc: '参数、价格区间、平台兼容、优缺点和适合人群' },
      { kind: 'GAME', label: '新增游戏资料', desc: '平台、车型赛道、入门设置、服务器和 MOD 信息' },
      { kind: 'COMPATIBILITY', label: '新增兼容记录', desc: '设备和游戏/平台是否可用、驱动版本、注意事项' },
      { kind: 'SETUP_TEMPLATE', label: '新增设置模板', desc: 'FFB、踏板曲线、按键映射，按入门/进阶/竞技沉淀' },
    ]
    : groups.includes('RACE')
      ? [
        { kind: 'SERIES', label: '新增赛事系列', desc: 'F1、MotoGP、NASCAR、WEC、WRC 等赛事入口' },
        { kind: 'RACE', label: '新增分站赛事', desc: '赛道、时间、场次、状态、直播和票务入口' },
        { kind: 'CIRCUIT', label: '新增赛道', desc: '国家、城市、长度、弯角、DRS、圈速纪录' },
        { kind: 'TEAM', label: '新增车队', desc: '队标、赛车型号、总部、车手阵容和颜色' },
        { kind: 'DRIVER', label: '新增车手', desc: '头像、车号、国籍、生日、车队和履历' },
        { kind: 'LIVE_TEXT', label: '新增直播文字', desc: '事故、进站、超车、调查、无线电摘录' },
      ]
      : [];

  return (
    <section className="space-y-5">
      <SectionHeader
        title={title}
        desc={desc}
        action={<button className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800" onClick={() => onAdd(activeKind)}><Plus className="h-4 w-4" />新增 {contentKindLabels[activeKind]}</button>}
      />
      {quickCreate.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {quickCreate.map(item => (
            <button
              key={item.kind}
              className="rounded-lg border border-slate-200 bg-white p-4 text-left hover:border-slate-300 hover:bg-slate-50"
              onClick={() => {
                setActiveKind(item.kind);
                onAdd(item.kind);
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-bold text-slate-950">{item.label}</p>
                <Plus className="h-4 w-4 text-rose-600" />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">{item.desc}</p>
            </button>
          ))}
        </div>
      )}
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {groups.map(kind => (
          <button key={kind} className={`rounded-lg border p-4 text-left ${activeKind === kind ? 'border-slate-950 bg-slate-950 text-white' : 'border-slate-200 bg-white text-slate-900 hover:bg-slate-50'}`} onClick={() => setActiveKind(kind)}>
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold">{contentKindLabels[kind]}</p>
              <span className={`rounded-md px-2 py-1 text-xs ${activeKind === kind ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-600'}`}>{data.content[kind]?.length || 0}</span>
            </div>
            <p className={`mt-2 text-xs ${activeKind === kind ? 'text-slate-200' : 'text-slate-500'}`}>{groupHints[kind] || '维护该模块的结构化资料、状态、图片和标签。'}</p>
          </button>
        ))}
      </div>
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-slate-400" value={keyword} onChange={event => setKeyword(event.target.value)} placeholder="搜索标题、状态、标签" />
      </div>
      <DataTable items={filtered} onEdit={onEdit} onDelete={onDelete} onOpen={onOpen} />
    </section>
  );
}

function parseParams(text: string) {
  return Object.fromEntries(
    text.split('\n')
      .map(line => line.trim())
      .filter(Boolean)
      .map(line => {
        const [key, ...rest] = line.split('=');
        return [key.trim(), rest.join('=').trim()];
      })
      .filter(([key]) => key)
  );
}

function safeId(value: unknown) {
  return String(value || 'item').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function rowsFrom(value: unknown): any[] {
  return Array.isArray(value) ? value : [];
}

function tableSeason(mr: any) {
  return mr?.RaceTable?.season
    || mr?.DriverTable?.season
    || mr?.ConstructorTable?.season
    || mr?.CircuitTable?.season
    || mr?.StandingsTable?.season
    || 'current';
}

function extractJolpicaItems(result: unknown, kind: string): ContentUpsertRequest[] {
  const root = result as any;
  const mr = root?.MRData;
  if (!mr) return [];
  const season = tableSeason(mr);

  if (kind === 'races') {
    return rowsFrom(mr?.RaceTable?.Races).map((race: any) => ({
      id: `ext-f1-${season}-${race.round}`,
      kind: 'RACE',
      title: race.raceName,
      subtitle: `${race.Circuit?.circuitName || ''} / ${race.date || ''}`,
      body: `来自 Jolpica-F1 的 ${season} F1 赛历数据。`,
      category: 'Grand Prix',
      source: 'Jolpica-F1',
      status: 'UPCOMING',
      seriesId: 'f1',
      tags: ['F1', String(season), race.Circuit?.Location?.country || ''],
      data: race,
      sortOrder: Number(race.round) || 0,
    }));
  }

  if (kind === 'circuits') {
    return rowsFrom(mr?.CircuitTable?.Circuits).map((circuit: any, index: number) => ({
      id: `ext-circuit-${circuit.circuitId}`,
      kind: 'CIRCUIT',
      title: circuit.circuitName,
      subtitle: `${circuit.Location?.locality || ''} / ${circuit.Location?.country || ''}`,
      body: `来自 Jolpica-F1 的赛道基础资料。`,
      category: 'circuit',
      source: 'Jolpica-F1',
      status: 'active',
      seriesId: 'f1',
      tags: ['F1', 'Circuit', circuit.Location?.country || ''],
      data: circuit,
      sortOrder: index + 1,
    }));
  }

  if (kind === 'drivers') {
    return rowsFrom(mr?.DriverTable?.Drivers).map((driver: any, index: number) => ({
      id: `ext-driver-${driver.driverId}`,
      kind: 'DRIVER',
      title: `${driver.givenName} ${driver.familyName}`,
      subtitle: `${driver.nationality || ''} / ${driver.permanentNumber ? `#${driver.permanentNumber}` : 'F1 Driver'}`,
      body: `来自 Jolpica-F1 的车手基础资料。`,
      category: 'F1',
      source: 'Jolpica-F1',
      status: 'active',
      seriesId: 'f1',
      tags: ['F1', 'Driver', driver.nationality || ''],
      data: driver,
      sortOrder: index + 1,
    }));
  }

  if (kind === 'constructors') {
    return rowsFrom(mr?.ConstructorTable?.Constructors).map((team: any, index: number) => ({
      id: `ext-team-${team.constructorId}`,
      kind: 'TEAM',
      title: team.name,
      subtitle: team.nationality || 'F1 Team',
      body: `来自 Jolpica-F1 的车队基础资料。`,
      category: 'F1',
      source: 'Jolpica-F1',
      status: 'active',
      seriesId: 'f1',
      tags: ['F1', 'Team', team.nationality || ''],
      data: team,
      sortOrder: index + 1,
    }));
  }

  if (kind === 'driver-standings' || kind === 'constructor-standings') {
    const list = rowsFrom(mr?.StandingsTable?.StandingsLists)[0];
    const rows = kind === 'driver-standings' ? rowsFrom(list?.DriverStandings) : rowsFrom(list?.ConstructorStandings);
    return [{
      id: `ext-standing-${kind}-${season}`,
      kind: 'STANDING',
      title: `F1 ${season} ${kind === 'driver-standings' ? '车手积分榜' : '车队积分榜'}`,
      subtitle: `${rows.length} 条排名 / Jolpica-F1`,
      body: `来自 Jolpica-F1 的 ${season} ${kind === 'driver-standings' ? '车手' : '车队'}积分榜，可作为前台积分榜和历史榜单数据。`,
      category: kind === 'driver-standings' ? 'DRIVERS' : 'TEAMS',
      source: 'Jolpica-F1',
      status: 'published',
      seriesId: 'f1',
      tags: ['F1', String(season), 'Standings'],
      data: { season, tableType: kind === 'driver-standings' ? 'drivers' : 'teams', rows },
      sortOrder: Number(season) || 0,
    }];
  }

  const race = rowsFrom(mr?.RaceTable?.Races)[0];
  if (race && kind === 'results') {
    const rows = rowsFrom(race.Results);
    return [{
      id: `ext-result-${season}-${race.round}`,
      kind: 'RACE_RESULT',
      title: `${race.raceName} 正赛结果`,
      subtitle: `${season} / Round ${race.round} / ${rows.length} 位车手`,
      body: '正赛结果表，包含名次、车手、车队、圈数、时间/差距、积分、退赛原因等原始字段。',
      category: 'Race',
      source: 'Jolpica-F1',
      status: 'published',
      seriesId: 'f1',
      tags: ['F1', String(season), race.raceName || '', 'Results'],
      data: { season, round: race.round, raceName: race.raceName, circuit: race.Circuit, rows },
      sortOrder: Number(race.round) || 0,
    }];
  }

  if (race && kind === 'qualifying') {
    const rows = rowsFrom(race.QualifyingResults);
    return [{
      id: `ext-qualifying-${season}-${race.round}`,
      kind: 'QUALIFYING_RESULT',
      title: `${race.raceName} 排位结果`,
      subtitle: `${season} / Round ${race.round} / ${rows.length} 位车手`,
      body: '排位结果表，包含 Q1/Q2/Q3、名次、车手和车队等原始字段。',
      category: 'Qualifying',
      source: 'Jolpica-F1',
      status: 'published',
      seriesId: 'f1',
      tags: ['F1', String(season), race.raceName || '', 'Qualifying'],
      data: { season, round: race.round, raceName: race.raceName, circuit: race.Circuit, rows },
      sortOrder: Number(race.round) || 0,
    }];
  }

  if (race && kind === 'laps') {
    const laps = rowsFrom(race.Laps);
    return [{
      id: `ext-laps-${season}-${race.round}`,
      kind: 'LAP_TIME',
      title: `${race.raceName} 圈速数据`,
      subtitle: `${season} / Round ${race.round} / ${laps.length} 圈`,
      body: 'Jolpica-F1 历史圈速快照，适合前台最快圈、逐圈复盘和数据详情页使用。',
      category: 'Race laps',
      source: 'Jolpica-F1',
      status: 'published',
      seriesId: 'f1',
      tags: ['F1', String(season), race.raceName || '', 'Lap times'],
      data: { season, round: race.round, raceName: race.raceName, circuit: race.Circuit, laps },
      sortOrder: Number(race.round) || 0,
    }];
  }

  if (race && kind === 'pitstops') {
    const rows = rowsFrom(race.PitStops);
    return [{
      id: `ext-pitstops-${season}-${race.round}`,
      kind: 'PIT_STOP',
      title: `${race.raceName} 进站数据`,
      subtitle: `${season} / Round ${race.round} / ${rows.length} 次进站`,
      body: 'Jolpica-F1 进站快照，适合前台进站策略、轮胎历史和赛后分析使用。',
      category: 'Pit stops',
      source: 'Jolpica-F1',
      status: 'published',
      seriesId: 'f1',
      tags: ['F1', String(season), race.raceName || '', 'Pit stops'],
      data: { season, round: race.round, raceName: race.raceName, circuit: race.Circuit, rows },
      sortOrder: Number(race.round) || 0,
    }];
  }

  return [];
}

function extractOpenF1Items(result: unknown, endpoint: string, paramsText: string): ContentUpsertRequest[] {
  const rows = rowsFrom(result);
  if (rows.length === 0) return [];
  const params = parseParams(paramsText);
  const sessionKey = params.session_key || rows[0]?.session_key || 'latest';
  const meetingKey = params.meeting_key || rows[0]?.meeting_key || '';
  const suffix = `${safeId(endpoint)}-${safeId(sessionKey)}-${Date.now()}`;

  if (endpoint === 'drivers') {
    return rows.map((driver: any, index: number) => ({
      id: `openf1-driver-${safeId(driver.driver_number || driver.full_name || index)}`,
      kind: 'DRIVER',
      title: driver.full_name || driver.broadcast_name || `Driver ${driver.driver_number}`,
      subtitle: `${driver.team_name || 'F1'} / #${driver.driver_number || '-'}`,
      body: '来自 OpenF1 的当前 session 车手资料，包含头像、车队色和车手号码。',
      category: 'F1',
      source: 'OpenF1',
      status: 'active',
      imageUrl: driver.headshot_url,
      seriesId: 'f1',
      tags: ['F1', 'OpenF1', driver.team_name || '', String(driver.driver_number || '')],
      data: driver,
      sortOrder: index + 1,
    }));
  }

  if (endpoint === 'sessions' || endpoint === 'meetings') {
    return rows.map((item: any, index: number) => ({
      id: `openf1-${endpoint}-${safeId(item.session_key || item.meeting_key || index)}`,
      kind: 'LIVE_SESSION',
      title: item.session_name || item.meeting_name || `${endpoint} ${index + 1}`,
      subtitle: `${item.location || item.country_name || ''} / ${item.date_start || item.year || ''}`,
      body: '来自 OpenF1 的 meeting/session 索引，用于后续圈速、遥测、天气、Race Control 查询。',
      category: endpoint,
      source: 'OpenF1',
      status: item.session_key === 'latest' ? 'live' : 'active',
      seriesId: 'f1',
      tags: ['F1', 'OpenF1', endpoint],
      data: item,
      sortOrder: index + 1,
    }));
  }

  const kindMap: Record<string, { kind: string; title: string; category: string; rowsKey: string }> = {
    laps: { kind: 'LAP_TIME', title: 'OpenF1 圈速快照', category: 'laps', rowsKey: 'rows' },
    car_data: { kind: 'TELEMETRY_SNAPSHOT', title: 'OpenF1 遥测快照', category: 'car_data', rowsKey: 'rows' },
    position: { kind: 'TELEMETRY_SNAPSHOT', title: 'OpenF1 位置快照', category: 'position', rowsKey: 'rows' },
    location: { kind: 'TELEMETRY_SNAPSHOT', title: 'OpenF1 坐标快照', category: 'location', rowsKey: 'rows' },
    intervals: { kind: 'TELEMETRY_SNAPSHOT', title: 'OpenF1 间隔快照', category: 'intervals', rowsKey: 'rows' },
    weather: { kind: 'WEATHER_SNAPSHOT', title: 'OpenF1 天气快照', category: 'weather', rowsKey: 'rows' },
    race_control: { kind: 'RACE_CONTROL', title: 'OpenF1 赛会控制消息', category: 'race_control', rowsKey: 'messages' },
    team_radio: { kind: 'TEAM_RADIO', title: 'OpenF1 车队语音索引', category: 'team_radio', rowsKey: 'clips' },
    pit: { kind: 'PIT_STOP', title: 'OpenF1 进站快照', category: 'pit', rowsKey: 'rows' },
    stints: { kind: 'PIT_STOP', title: 'OpenF1 Stint 快照', category: 'stints', rowsKey: 'rows' },
  };

  const mapped = kindMap[endpoint] || { kind: 'TELEMETRY_SNAPSHOT', title: `OpenF1 ${endpoint} 快照`, category: endpoint, rowsKey: 'rows' };
  return [{
    id: `openf1-${suffix}`,
    kind: mapped.kind,
    title: mapped.title,
    subtitle: `session_key=${sessionKey} / ${rows.length} 条`,
    body: '从 OpenF1 拉取的外部数据快照。高频实时数据建议保存快照或按需展示，不建议手工逐条录入。',
    category: mapped.category,
    source: 'OpenF1',
    status: 'synced',
    seriesId: 'f1',
    tags: ['F1', 'OpenF1', endpoint, String(sessionKey)],
    data: { provider: 'OpenF1', endpoint, params, meetingKey, sessionKey, [mapped.rowsKey]: rows },
    sortOrder: 0,
  }];
}

function ExternalDataPanel({
  providers,
  onImport,
}: {
  providers?: ExternalProviders;
  onImport: (items: ContentUpsertRequest[]) => Promise<void>;
}) {
  const [season, setSeason] = useState('current');
  const [round, setRound] = useState('1');
  const [jolpicaKind, setJolpicaKind] = useState('races');
  const [openEndpoint, setOpenEndpoint] = useState('drivers');
  const [openParams, setOpenParams] = useState('session_key=latest');
  const [result, setResult] = useState<unknown>(null);
  const [source, setSource] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [syncNotice, setSyncNotice] = useState('');

  const jolpicaPath = () => {
    if (['results', 'qualifying', 'laps', 'pitstops'].includes(jolpicaKind)) return `${season}/${round}/${jolpicaKind}`;
    return `${season}/${jolpicaKind}`;
  };

  const fetchJolpica = async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await adminApi.jolpica(jolpicaPath());
      setResult(payload);
      setSource(`jolpica:${jolpicaKind}`);
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : 'Jolpica 请求失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchOpenF1 = async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await adminApi.openF1(openEndpoint, parseParams(openParams));
      setResult(payload);
      setSource(`openf1:${openEndpoint}`);
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : 'OpenF1 请求失败');
    } finally {
      setLoading(false);
    }
  };

  const importable = source.startsWith('jolpica:')
    ? extractJolpicaItems(result, source.replace('jolpica:', ''))
    : source.startsWith('openf1:')
      ? extractOpenF1Items(result, source.replace('openf1:', ''), openParams)
      : [];

  const syncCurrentSeason = async () => {
    setLoading(true);
    setError('');
    setSyncNotice('');
    try {
      const payload = await adminApi.syncCurrentF1(season);
      setSyncNotice(`${payload.message}：${payload.imported} 条`);
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : '当前赛季同步失败');
    } finally {
      setLoading(false);
    }
  };

  const syncNews = async () => {
    setLoading(true);
    setError('');
    setSyncNotice('');
    try {
      const payload = await adminApi.syncLatestNews(20);
      setSyncNotice(`${payload.message}：${payload.synced} 条`);
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : '最新新闻同步失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-5">
      <SectionHeader title="外部 F1 数据接入" desc="Jolpica-F1 负责赛历、结果、积分、车手、车队、赛道；OpenF1 负责圈速、遥测、天气、Race Control、位置和车队语音。实时/遥测不建议手动录入。" />
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="font-bold text-slate-950">一键同步中心</h3>
            <p className="mt-1 text-sm text-slate-500">把当前 F1 赛季赛历、积分榜和最新 Motorsport 新闻同步到本地资料库，前台仍会优先读取实时接口。</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50" onClick={syncCurrentSeason} disabled={loading}>同步当前 F1 赛季</button>
            <button className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50" onClick={syncNews} disabled={loading}>同步最新新闻</button>
          </div>
        </div>
        {syncNotice && <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">{syncNotice}</p>}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h3 className="font-bold text-slate-950">数据源策略</h3>
          <p className="mt-2 text-sm text-slate-600">{providers?.strategy || '正在读取数据源...'}</p>
          <div className="mt-4 space-y-3">
            {(providers?.providers || []).map(provider => (
              <div key={provider.name} className="rounded-lg bg-slate-50 p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-slate-900">{provider.name}</p>
                  <Pill status="active">{provider.requiresKey ? '需要 Key' : '免 Key'}</Pill>
                </div>
                <p className="mt-1 text-xs text-slate-500">{provider.role}</p>
                <p className="mt-2 font-mono text-[11px] text-slate-400">{provider.baseUrl}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h3 className="font-bold text-slate-950">Jolpica-F1 导入</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <input className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" value={season} onChange={event => setSeason(event.target.value)} placeholder="current / 2025" />
            <input className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" value={round} onChange={event => setRound(event.target.value)} placeholder="分站 round" />
            <select className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" value={jolpicaKind} onChange={event => setJolpicaKind(event.target.value)}>
              <option value="races">赛历</option>
              <option value="circuits">赛道</option>
              <option value="drivers">车手</option>
              <option value="constructors">车队</option>
              <option value="driver-standings">车手积分</option>
              <option value="constructor-standings">车队积分</option>
              <option value="results">分站结果</option>
              <option value="qualifying">排位结果</option>
              <option value="laps">圈速</option>
              <option value="pitstops">进站</option>
            </select>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800" onClick={fetchJolpica} disabled={loading}>读取数据</button>
            <button className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50" onClick={() => onImport(importable)} disabled={importable.length === 0}>导入 {importable.length} 条到本地库</button>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-2">
          <h3 className="font-bold text-slate-950">OpenF1 准实时/遥测查询</h3>
          <div className="mt-4 grid gap-3 lg:grid-cols-[220px_1fr_auto]">
            <select className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" value={openEndpoint} onChange={event => setOpenEndpoint(event.target.value)}>
              {['drivers', 'meetings', 'sessions', 'laps', 'car_data', 'position', 'weather', 'race_control', 'team_radio', 'pit', 'stints', 'intervals', 'location'].map(endpoint => <option key={endpoint} value={endpoint}>{endpoint}</option>)}
            </select>
            <textarea className="min-h-20 rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs outline-none focus:border-slate-400" value={openParams} onChange={event => setOpenParams(event.target.value)} placeholder={'session_key=latest\ndriver_number=44'} />
            <button className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800" onClick={fetchOpenF1} disabled={loading}>查询</button>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50" onClick={() => onImport(importable)} disabled={!source.startsWith('openf1:') || importable.length === 0}>保存 OpenF1 快照 {source.startsWith('openf1:') ? importable.length : 0} 条</button>
            <p className="text-xs text-slate-500">遥测、位置、天气、Race Control、车队语音会保存为快照；车手和 session 可导入资料库。</p>
          </div>
        </div>
      </div>

      {(error || result !== null) && (
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-bold text-slate-950">返回数据预览</h3>
            <Pill status={error ? 'error' : 'active'}>{error || source || 'result'}</Pill>
          </div>
          <pre className="mt-4 max-h-[420px] overflow-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-100">{error || JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </section>
  );
}

export default function AdminApp() {
  const [section, setSection] = useState<AdminSection>('dashboard');
  const [loadState, setLoadState] = useState<LoadState>('idle');
  const [data, setData] = useState<AdminData>(emptyData);
  const [draft, setDraft] = useState<DraftState | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [detail, setDetail] = useState<ContentDto | null>(null);
  const [feedbackReply, setFeedbackReply] = useState<Record<string, string>>({});
  const [postComments, setPostComments] = useState<Record<string, CommentDto[]>>({});
  const [profileDraft, setProfileDraft] = useState<Partial<ProfileDto>>({});
  const [notificationDraft, setNotificationDraft] = useState({ title: '', message: '', type: 'system' });

  const load = useCallback(async () => {
    setLoadState('loading');
    setError('');
    try {
      const [health, feedback, reports, profile, notifications, providers, ...kindResults] = await Promise.all([
        adminApi.health(),
        adminApi.feedback(),
        adminApi.reports(),
        adminApi.profile(),
        adminApi.notifications(),
        adminApi.externalProviders().catch(() => undefined),
        ...contentKinds.map(kind => adminApi.content(kind)),
      ]);

      const content = Object.fromEntries(contentKinds.map((kind, index) => [kind, kindResults[index] as ContentDto[]]));
      setData({ health, content, feedback, reports, profile, notifications, providers });
      setProfileDraft(profile);
      setFeedbackReply(Object.fromEntries(feedback.map(item => [item.id, item.officialReply || ''])));
      setLoadState('ready');
    } catch (exception) {
      setLoadState('error');
      setError(exception instanceof Error ? exception.message : '后台数据加载失败');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = (kind: string) => {
    setEditingId(null);
    setDraft(toDraft(kind));
  };

  const openEdit = (item: ContentDto) => {
    setEditingId(item.id);
    setDraft(toDraft(item.kind, item));
  };

  const saveContent = async () => {
    if (!draft) return;
    setSaving(true);
    setError('');
    try {
      const payload = parseDraft(draft);
      if (editingId) {
        await adminApi.updateContent(editingId, payload);
        setNotice('资料已更新');
      } else {
        await adminApi.createContent(payload);
        setNotice('资料已新增');
      }
      setDraft(null);
      setEditingId(null);
      await load();
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const deleteContent = async (item: ContentDto) => {
    if (!window.confirm(`确认删除「${item.title}」吗？`)) return;
    try {
      await adminApi.deleteContent(item.id);
      setNotice('资料已删除');
      await load();
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : '删除失败');
    }
  };

  const importExternal = async (items: ContentUpsertRequest[]) => {
    if (items.length === 0) return;
    setSaving(true);
    setError('');
    try {
      for (const item of items) {
        try {
          await adminApi.createContent(item);
        } catch {
          if (item.id) await adminApi.updateContent(item.id, item);
        }
      }
      setNotice(`已导入/更新 ${items.length} 条外部数据`);
      await load();
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : '导入失败');
    } finally {
      setSaving(false);
    }
  };

  const updateFeedback = async (item: FeedbackDto, status: string) => {
    try {
      await adminApi.updateFeedback(item.id, { status, officialReply: feedbackReply[item.id] });
      setNotice('反馈状态已更新');
      await load();
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : '反馈更新失败');
    }
  };

  const showComments = async (postId: string) => {
    try {
      const comments = await adminApi.postComments(postId);
      setPostComments(previous => ({ ...previous, [postId]: comments }));
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : '评论加载失败');
    }
  };

  const saveProfile = async () => {
    try {
      await adminApi.updateProfile(profileDraft);
      setNotice('用户资料已更新');
      await load();
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : '用户资料保存失败');
    }
  };

  const createNotification = async () => {
    if (!notificationDraft.title.trim() || !notificationDraft.message.trim()) {
      setError('通知标题和内容不能为空');
      return;
    }
    try {
      await adminApi.createNotification(notificationDraft);
      setNotificationDraft({ title: '', message: '', type: 'system' });
      setNotice('通知已发送');
      await load();
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : '通知发送失败');
    }
  };

  const counts = {
    all: Object.values(data.content).flat().length,
    motorsport: contentGroups.motorsport.reduce((sum, kind) => sum + (data.content[kind]?.length || 0), 0),
    sim: contentGroups.sim.reduce((sum, kind) => sum + (data.content[kind]?.length || 0), 0),
    pendingFeedback: data.feedback.filter(item => !['shipped', 'closed', 'done'].includes(item.status.toLowerCase())).length,
  };

  const renderDashboard = () => (
    <section className="space-y-6">
      <SectionHeader title="后台工作台" desc="这是 App 真正的运营后台：内容、赛事资料、模拟资料、外部数据、社区、反馈和用户通知都从这里维护。" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="后端状态" value={data.health?.status || 'unknown'} hint={data.health?.service || API_BASE} icon={Activity} />
        <StatCard label="赛车资料" value={counts.motorsport} hint="系列、赛事、赛道、车队、车手" icon={Flag} />
        <StatCard label="模拟资料" value={counts.sim} hint="设备、品牌、游戏、兼容性" icon={Gamepad2} />
        <StatCard label="待处理反馈" value={counts.pendingFeedback} hint="建议、纠错、体验问题" icon={ShieldAlert} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {[
          { title: '赛车资料库', desc: '补赛事库、赛道库、车队库、车手库、积分榜和 Live Text。', icon: Trophy, action: () => setSection('motorsport') },
          { title: '模拟资料库', desc: '补设备类型、设备品牌、游戏分类、设备参数、兼容性和设置模板。', icon: MonitorCog, action: () => setSection('sim') },
          { title: '外部数据接入', desc: 'Jolpica-F1 和 OpenF1 直接接入，避免手动录入实时信息和遥测。', icon: Cloud, action: () => setSection('external') },
        ].map(card => {
          const Icon = card.icon;
          return (
            <button key={card.title} className="rounded-lg border border-slate-200 bg-white p-5 text-left hover:bg-slate-50" onClick={card.action}>
              <Icon className="h-6 w-6 text-slate-950" />
              <h3 className="mt-4 font-bold text-slate-950">{card.title}</h3>
              <p className="mt-2 text-sm text-slate-500">{card.desc}</p>
            </button>
          );
        })}
      </div>
    </section>
  );

  const renderCommunity = () => (
    <section className="space-y-5">
      <SectionHeader title="社区审核" desc="审核帖子、查看评论、处理举报、观察社区内容质量。" action={<button className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white" onClick={() => openNew('POST')}>新增帖子</button>} />
      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <DataTable items={data.content.POST || []} onOpen={setDetail} onEdit={openEdit} onDelete={deleteContent} />
        <div className="space-y-4">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h3 className="font-bold text-slate-950">举报队列</h3>
            <div className="mt-3 space-y-3">
              {data.reports.length === 0 && <p className="text-sm text-slate-500">暂无举报</p>}
              {data.reports.map(report => <div key={report.id} className="rounded-lg bg-rose-50 p-3 text-sm"><p className="font-semibold text-rose-700">{report.label || report.targetId}</p><p className="mt-1 text-xs text-rose-600">{report.targetType} / {report.meta}</p></div>)}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h3 className="font-bold text-slate-950">评论抽查</h3>
            <div className="mt-3 space-y-2">
              {(data.content.POST || []).slice(0, 5).map(post => (
                <div key={post.id} className="rounded-lg border border-slate-200 p-3">
                  <button className="text-left text-sm font-semibold text-slate-900 hover:text-rose-600" onClick={() => showComments(post.id)}>{post.title}</button>
                  {(postComments[post.id] || []).map(comment => <p key={comment.id} className="mt-2 rounded-md bg-slate-50 p-2 text-xs text-slate-600">{comment.userName}: {comment.text}</p>)}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );

  const renderFeedback = () => (
    <section className="space-y-5">
      <SectionHeader title="反馈共创管理" desc="处理用户建议、纠错、问题反馈，并维护官方回复和状态。" />
      <div className="grid gap-4">
        {data.feedback.map(item => (
          <div key={item.id} className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-2xl">
                <div className="flex flex-wrap items-center gap-2"><h3 className="font-bold text-slate-950">{item.title}</h3><Pill status={item.status}>{item.status}</Pill><span className="text-xs text-slate-500">{item.votes} 票 / {item.comments} 评论</span></div>
                <p className="mt-2 text-sm text-slate-600">{item.detail}</p>
                <p className="mt-2 text-xs text-slate-500">{item.category} / {item.module} / {item.author}</p>
              </div>
              <div className="flex flex-wrap gap-2">{['received', 'reviewing', 'building', 'shipped', 'closed'].map(status => <button key={status} className="rounded-md border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50" onClick={() => updateFeedback(item, status)}>{status}</button>)}</div>
            </div>
            <textarea className="mt-4 min-h-20 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" value={feedbackReply[item.id] || ''} onChange={event => setFeedbackReply(previous => ({ ...previous, [item.id]: event.target.value }))} placeholder="官方回复" />
          </div>
        ))}
      </div>
    </section>
  );

  const renderUsers = () => (
    <section className="space-y-5">
      <SectionHeader title="用户与通知" desc="维护 demo 用户资料、模拟设备清单、常玩游戏和站内通知。" />
      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h3 className="font-bold text-slate-950">个人主页资料</h3>
          <div className="mt-4 grid gap-3">
            {[
              ['name', '昵称'], ['handle', '账号'], ['avatar', '头像 URL'], ['bio', '简介'], ['team', '车队/组织'], ['level', '等级'], ['bestLap', '最好成绩'], ['focusEntityId', '主关注 ID'],
            ].map(([key, label]) => <label key={key} className="text-sm font-medium text-slate-700">{label}<input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" value={String((profileDraft as Record<string, unknown>)[key] || '')} onChange={event => setProfileDraft(previous => ({ ...previous, [key]: event.target.value }))} /></label>)}
            <label className="text-sm font-medium text-slate-700">常玩游戏，逗号分隔<input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" value={(profileDraft.favoriteGames || []).join(', ')} onChange={event => setProfileDraft(previous => ({ ...previous, favoriteGames: event.target.value.split(',').map(item => item.trim()).filter(Boolean) }))} /></label>
            <label className="text-sm font-medium text-slate-700">设备清单，逗号分隔<input className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" value={(profileDraft.rig || []).join(', ')} onChange={event => setProfileDraft(previous => ({ ...previous, rig: event.target.value.split(',').map(item => item.trim()).filter(Boolean) }))} /></label>
            <button className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800" onClick={saveProfile}><Save className="h-4 w-4" />保存用户资料</button>
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between"><h3 className="font-bold text-slate-950">发送通知</h3><Pill status="received">未读 {data.notifications?.unreadCount || 0}</Pill></div>
            <div className="mt-4 grid gap-3">
              <input className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" value={notificationDraft.title} onChange={event => setNotificationDraft(previous => ({ ...previous, title: event.target.value }))} placeholder="通知标题" />
              <textarea className="min-h-24 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" value={notificationDraft.message} onChange={event => setNotificationDraft(previous => ({ ...previous, message: event.target.value }))} placeholder="通知内容" />
              <select className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400" value={notificationDraft.type} onChange={event => setNotificationDraft(previous => ({ ...previous, type: event.target.value }))}><option value="system">系统</option><option value="race">赛事</option><option value="focus">主关注</option><option value="community">社区</option></select>
              <button className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800" onClick={createNotification}>发送通知</button>
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between"><h3 className="font-bold text-slate-950">通知列表</h3><button className="text-xs font-semibold text-slate-500 hover:text-slate-950" onClick={async () => { await adminApi.markAllNotificationsRead(); await load(); }}>全部已读</button></div>
            <div className="mt-4 space-y-3">{(data.notifications?.items || []).map(item => <button key={item.id} className="block w-full rounded-lg border border-slate-200 p-3 text-left hover:bg-slate-50" onClick={async () => { await adminApi.markNotificationRead(item.id); await load(); }}><div className="flex items-center justify-between gap-3"><p className="text-sm font-semibold text-slate-900">{item.title}</p><Pill status={item.read ? 'closed' : 'received'}>{item.read ? '已读' : '未读'}</Pill></div><p className="mt-1 text-xs text-slate-500">{item.message}</p></button>)}</div>
          </div>
        </div>
      </div>
    </section>
  );

  const renderSection = () => {
    if (loadState === 'loading' && !data.health) return <div className="rounded-lg border border-slate-200 bg-white p-10 text-center text-slate-500">正在连接 Java 后端...</div>;
    switch (section) {
      case 'dashboard': return renderDashboard();
      case 'content': return <LibraryManager title="内容运营" desc="维护首页轮播、新闻、视频、图库、深度分析、采访和赛后总结。" groups={contentGroups.content} data={data} onAdd={openNew} onEdit={openEdit} onDelete={deleteContent} onOpen={setDetail} />;
      case 'motorsport': return <LibraryManager title="赛车资料库" desc="维护赛事库、赛事分站、赛道库、车队库、车手库、积分榜和实时文字直播资料。" groups={contentGroups.motorsport} data={data} onAdd={openNew} onEdit={openEdit} onDelete={deleteContent} onOpen={setDetail} />;
      case 'sim': return <LibraryManager title="模拟资料库" desc="维护设备类型、品牌、设备参数、游戏库、兼容性、设置模板、装机秀和活动。" groups={contentGroups.sim} data={data} onAdd={openNew} onEdit={openEdit} onDelete={deleteContent} onOpen={setDetail} />;
      case 'community': return renderCommunity();
      case 'feedback': return renderFeedback();
      case 'external': return <ExternalDataPanel providers={data.providers} onImport={importExternal} />;
      case 'users': return renderUsers();
      default: return renderDashboard();
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-slate-900">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white lg:block">
        <div className="border-b border-slate-200 px-5 py-5"><p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-600">INTAKE</p><h1 className="mt-1 text-xl font-extrabold text-slate-950">管理后台</h1><p className="mt-1 text-xs text-slate-500">内容、资料、数据与社区运营</p></div>
        <nav className="space-y-1 p-3">{navItems.map(item => { const Icon = item.icon; const active = item.id === section; return <button key={item.id} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold ${active ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'}`} onClick={() => setSection(item.id)}><Icon className="h-4 w-4" />{item.label}</button>; })}</nav>
        <div className="absolute bottom-0 left-0 right-0 border-t border-slate-200 p-4 text-xs text-slate-500"><p>API: {API_BASE}</p><a className="mt-2 inline-block font-semibold text-slate-700 hover:text-rose-600" href="/">返回用户端 App</a></div>
      </aside>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="flex min-h-16 flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between lg:px-8">
            <div className="flex flex-wrap items-center gap-2 lg:hidden">{navItems.map(item => <button key={item.id} className={`rounded-md px-3 py-2 text-xs font-semibold ${item.id === section ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-600'}`} onClick={() => setSection(item.id)}>{item.label}</button>)}</div>
            <div className="hidden lg:block"><p className="text-sm font-semibold text-slate-950">Racing Admin Console</p><p className="text-xs text-slate-500">后台连接 Spring Boot，外部 F1 数据由后端代理接入</p></div>
            <div className="flex items-center gap-2"><a className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50" href="/">用户端</a><button className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50" onClick={load}><RefreshCw className="h-4 w-4" />刷新</button></div>
          </div>
        </header>
        <main className="px-4 py-6 lg:px-8">
          {(notice || error || loadState === 'error') && <div className={`mb-4 rounded-lg border px-4 py-3 text-sm ${error ? 'border-rose-100 bg-rose-50 text-rose-700' : 'border-emerald-100 bg-emerald-50 text-emerald-700'}`}>{error || notice}</div>}
          {renderSection()}
        </main>
      </div>
      <ContentEditor draft={draft} setDraft={setDraft} onClose={() => { setDraft(null); setEditingId(null); }} onSave={saveContent} saving={saving} />
      <DetailDrawer item={detail} onClose={() => setDetail(null)} />
    </div>
  );
}
