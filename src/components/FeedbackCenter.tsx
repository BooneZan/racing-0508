import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Bug,
  Check,
  CheckCircle2,
  Clock3,
  Database,
  Filter,
  Heart,
  Lightbulb,
  MessageSquare,
  Plus,
  Rocket,
  Send,
  Tag,
  Wrench,
} from 'lucide-react';
import CommentThread, { type ThreadCommentSeed } from './CommentThread';

type FeedbackCategory = '功能建议' | '问题反馈' | '内容纠错' | '体验优化' | '数据补充';
type FeedbackStatus = 'received' | 'reviewing' | 'building' | 'shipped' | 'paused';

interface FeedbackItem {
  id: string;
  title: string;
  detail: string;
  category: FeedbackCategory;
  module: string;
  status: FeedbackStatus;
  votes: number;
  comments: number;
  author: string;
  time: string;
  tags: string[];
  officialReply?: string;
}

interface FeedbackCenterProps {
  onBack: () => void;
  initialMode?: 'list' | 'compose';
}

const statusConfig: Record<FeedbackStatus, { label: string; icon: React.ElementType; className: string; hint: string }> = {
  received: { label: '已收到', icon: Clock3, className: 'bg-slate-100 text-slate-600 border-slate-200', hint: '等待产品整理' },
  reviewing: { label: '评估中', icon: Filter, className: 'bg-blue-50 text-racing-blue border-blue-100', hint: '正在看影响范围' },
  building: { label: '开发中', icon: Wrench, className: 'bg-amber-50 text-amber-600 border-amber-100', hint: '已经进入迭代' },
  shipped: { label: '已上线', icon: CheckCircle2, className: 'bg-green-50 text-green-600 border-green-100', hint: '可在当前版本体验' },
  paused: { label: '暂缓', icon: Clock3, className: 'bg-slate-50 text-slate-400 border-slate-100', hint: '条件未成熟' },
};

const categoryMeta: Record<FeedbackCategory, { icon: React.ElementType; helper: string }> = {
  功能建议: { icon: Lightbulb, helper: '想要的新功能、流程或模块' },
  问题反馈: { icon: Bug, helper: '打不开、点不动、显示错乱' },
  内容纠错: { icon: Database, helper: '赛程、积分、参数、资料错误' },
  体验优化: { icon: Rocket, helper: '排版、入口、效率、移动端体验' },
  数据补充: { icon: Tag, helper: '装备参数、游戏资料、车手车队信息' },
};

const seedFeedback: FeedbackItem[] = [
  {
    id: 'fb-global-search',
    title: '增加全局搜索，能同时搜新闻、赛事、车手、车队和设备',
    detail: '现在内容越来越多，用户不一定知道入口在哪里。搜索应该覆盖所有内容，并且点击结果能直接进入对应页面。',
    category: '功能建议',
    module: '全局导航',
    status: 'shipped',
    votes: 128,
    comments: 24,
    author: 'DataDelta',
    time: '今天',
    tags: ['搜索', '导航', '信息架构'],
    officialReply: '已加入顶部搜索入口，先覆盖新闻、赛事、主关注实体、模拟设备和游戏，后续再接真实后端索引。',
  },
  {
    id: 'fb-saved-center',
    title: '收藏以后要有地方统一查看，还要能按内容类型筛选',
    detail: '新闻、帖子、赛事、设备都能收藏，但需要一个收藏中心，否则收藏动作没有闭环。',
    category: '体验优化',
    module: '个人主页',
    status: 'building',
    votes: 96,
    comments: 17,
    author: 'MonzaLateBraker',
    time: '昨天',
    tags: ['收藏', '个人主页'],
    officialReply: '个人主页已经承接收藏列表，本轮补充类型筛选，减少内容多时的查找压力。',
  },
  {
    id: 'fb-gear-correction',
    title: '设备参数页需要纠错入口，尤其是扭矩、平台兼容和价格区间',
    detail: '模拟设备更新很快，用户能帮忙纠错会比官方慢慢维护更准。',
    category: '内容纠错',
    module: '模拟 / 设备库',
    status: 'reviewing',
    votes: 76,
    comments: 12,
    author: 'RigLab_老高',
    time: '2 天前',
    tags: ['设备库', '参数', '兼容性'],
    officialReply: '先在反馈中心沉淀内容纠错，后续每个设备详情页会直接挂纠错按钮。',
  },
  {
    id: 'fb-race-live-empty',
    title: '没比赛时不要显示实时直播，要显示下一场比赛和倒计时',
    detail: '当前赛事和下场赛事不会同时出现，比赛日模块应该按真实状态切换。',
    category: '体验优化',
    module: '首页 / 赛事',
    status: 'shipped',
    votes: 152,
    comments: 33,
    author: 'Aiboo Racing',
    time: '本周',
    tags: ['比赛日', '实时', '首页'],
    officialReply: '首页比赛日卡片已改成 Live / Next Race 单状态，赛事页继续承接完整实时中心。',
  },
];

const releaseNotes = [
  { version: '0508-A', title: '共创中心上线', detail: '新增反馈提交、投票、状态流转、官方回复和更新记录。' },
  { version: '0508-B', title: '搜索入口补齐', detail: '顶部可以跨新闻、赛事、车手车队、模拟设备和游戏搜索。' },
  { version: '0508-C', title: '个人主页闭环', detail: '收藏内容增加类型筛选，反馈专区可从个人主页进入。' },
];

const modules = ['首页', '赛事', '主关注', '社区', '模拟', '个人主页', '数据资料'];
const categories = Object.keys(categoryMeta) as FeedbackCategory[];

function readFeedback() {
  try {
    const stored = window.localStorage.getItem('intake.feedbackItems');
    return stored ? JSON.parse(stored) as FeedbackItem[] : seedFeedback;
  } catch {
    return seedFeedback;
  }
}

function writeFeedback(items: FeedbackItem[]) {
  try {
    window.localStorage.setItem('intake.feedbackItems', JSON.stringify(items));
  } catch {
    // Prototype storage only.
  }
}

function readVotedIds() {
  try {
    const stored = window.localStorage.getItem('intake.feedbackVotes');
    return stored ? JSON.parse(stored) as string[] : [];
  } catch {
    return [];
  }
}

function writeVotedIds(ids: string[]) {
  try {
    window.localStorage.setItem('intake.feedbackVotes', JSON.stringify(ids));
  } catch {
    // Prototype storage only.
  }
}

export default function FeedbackCenter({ onBack, initialMode = 'list' }: FeedbackCenterProps) {
  const [items, setItems] = useState<FeedbackItem[]>(() => readFeedback());
  const [votedIds, setVotedIds] = useState<string[]>(() => readVotedIds());
  const [selectedCategory, setSelectedCategory] = useState<'全部' | FeedbackCategory>('全部');
  const [selectedStatus, setSelectedStatus] = useState<'全部' | FeedbackStatus>('全部');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [composeOpen, setComposeOpen] = useState(initialMode === 'compose');
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [category, setCategory] = useState<FeedbackCategory>('功能建议');
  const [module, setModule] = useState('首页');
  const [tags, setTags] = useState('移动端, 体验优化');
  const [toast, setToast] = useState('');

  const selectedItem = items.find(item => item.id === selectedItemId) || null;
  const visibleItems = useMemo(() => {
    return items
      .filter(item => selectedCategory === '全部' || item.category === selectedCategory)
      .filter(item => selectedStatus === '全部' || item.status === selectedStatus)
      .slice()
      .sort((a, b) => Number(b.status === 'building') - Number(a.status === 'building') || b.votes - a.votes);
  }, [items, selectedCategory, selectedStatus]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 1500);
  };

  const persistItems = (next: FeedbackItem[]) => {
    setItems(next);
    writeFeedback(next);
  };

  const persistVotes = (next: string[]) => {
    setVotedIds(next);
    writeVotedIds(next);
  };

  const toggleVote = (itemId: string) => {
    const voted = votedIds.includes(itemId);
    persistVotes(voted ? votedIds.filter(id => id !== itemId) : [...votedIds, itemId]);
    persistItems(items.map(item => item.id === itemId ? { ...item, votes: Math.max(0, item.votes + (voted ? -1 : 1)) } : item));
  };

  const submitFeedback = () => {
    if (!title.trim() || !detail.trim()) {
      showToast('先把标题和详细说明写完整');
      return;
    }

    const nextItem: FeedbackItem = {
      id: `fb-local-${Date.now()}`,
      title: title.trim(),
      detail: detail.trim(),
      category,
      module,
      status: 'received',
      votes: 1,
      comments: 0,
      author: 'Aiboo Racing',
      time: '刚刚',
      tags: tags.split(',').map(tag => tag.trim()).filter(Boolean),
      officialReply: '已收到，会先整理影响范围和复现路径。',
    };

    persistItems([nextItem, ...items]);
    persistVotes([...votedIds, nextItem.id]);
    setTitle('');
    setDetail('');
    setTags('移动端, 体验优化');
    setCategory('功能建议');
    setModule('首页');
    setComposeOpen(false);
    setSelectedItemId(nextItem.id);
    showToast('反馈已提交');
  };

  const commentSeeds = (item: FeedbackItem): ThreadCommentSeed[] => [
    {
      user: 'Intake 产品组',
      role: '官方',
      text: item.officialReply || '已经收到，后续会在这里更新处理进度。',
      time: item.status === 'shipped' ? '已上线' : '处理中',
      likes: 18,
    },
    {
      user: '社区用户',
      role: '共创',
      text: '这个建议很有必要，希望可以保留状态更新和投票。',
      time: '今天',
      likes: 8,
    },
  ];

  if (selectedItem) {
    const StatusIcon = statusConfig[selectedItem.status].icon;
    const CategoryIcon = categoryMeta[selectedItem.category].icon;
    const voted = votedIds.includes(selectedItem.id);

    return (
      <div className="space-y-5 pb-12">
        <BackTitle title="反馈详情" description="可以投票、补充说明，也能看到官方处理状态。" onBack={() => setSelectedItemId(null)} />

        <article className="glass-morphism rounded-[1.75rem] p-5 border border-white/80 shadow-premium space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-racing-red/5 text-[9px] font-black text-racing-red border border-racing-red/10">
                  <CategoryIcon className="w-3 h-3" />
                  {selectedItem.category}
                </span>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] font-black border ${statusConfig[selectedItem.status].className}`}>
                  <StatusIcon className="w-3 h-3" />
                  {statusConfig[selectedItem.status].label}
                </span>
              </div>
              <h2 className="mt-4 text-[20px] font-display font-black italic text-slate-900 leading-tight">{selectedItem.title}</h2>
              <p className="mt-2 text-[11px] font-bold text-slate-400">{selectedItem.module} · {selectedItem.author} · {selectedItem.time}</p>
            </div>
            <button
              type="button"
              onClick={() => toggleVote(selectedItem.id)}
              className={`min-w-14 rounded-2xl px-3 py-3 border flex flex-col items-center gap-1 active:scale-95 ${voted ? 'bg-racing-red/5 border-racing-red/10 text-racing-red' : 'bg-white border-slate-100 text-slate-400'}`}
            >
              <Heart className={`w-4 h-4 ${voted ? 'fill-racing-red/20' : ''}`} />
              <span className="text-[10px] font-black mono-data">{selectedItem.votes}</span>
            </button>
          </div>

          <p className="text-[13px] font-bold text-slate-600 leading-relaxed">{selectedItem.detail}</p>

          <div className="grid grid-cols-4 gap-2">
            {(['received', 'reviewing', 'building', 'shipped'] as FeedbackStatus[]).map(status => {
              const currentIndex = ['received', 'reviewing', 'building', 'shipped'].indexOf(selectedItem.status);
              const index = ['received', 'reviewing', 'building', 'shipped'].indexOf(status);
              const done = currentIndex >= index && selectedItem.status !== 'paused';
              return (
                <div key={status} className={`rounded-2xl p-3 border text-center ${done ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-400 border-slate-100'}`}>
                  <p className="text-[9px] font-black">{statusConfig[status].label}</p>
                  <p className="mt-1 text-[8px] font-bold opacity-70">{statusConfig[status].hint}</p>
                </div>
              );
            })}
          </div>

          {selectedItem.officialReply && (
            <div className="rounded-[1.5rem] bg-slate-900 text-white p-4">
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-white/50">Official Reply</p>
              <p className="mt-2 text-[12px] font-bold leading-relaxed">{selectedItem.officialReply}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {selectedItem.tags.map(tag => (
              <span key={tag} className="px-3 py-1.5 rounded-full bg-white border border-slate-100 text-[9px] font-black text-slate-500">
                #{tag}
              </span>
            ))}
          </div>
        </article>

        <CommentThread
          contentId={`feedback-${selectedItem.id}`}
          title="补充讨论"
          placeholder="补充复现路径、截图说明或你的使用场景"
          initialComments={commentSeeds(selectedItem)}
          onCommentAdded={() => {
            persistItems(items.map(item => item.id === selectedItem.id ? { ...item, comments: item.comments + 1 } : item));
          }}
        />
      </div>
    );
  }

  if (composeOpen) {
    const CategoryIcon = categoryMeta[category].icon;

    return (
      <div className="space-y-5 pb-12">
        <BackTitle title="提交反馈" description="把建议写成可判断、可讨论、可排期的问题，后续会显示处理状态。" onBack={() => setComposeOpen(false)} />

        <section className="glass-morphism rounded-[1.75rem] p-4 border border-white/80 shadow-premium space-y-4">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1 mb-2">反馈类型</label>
            <div className="grid grid-cols-2 gap-2">
              {categories.map(item => {
                const Icon = categoryMeta[item].icon;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    className={`min-h-16 rounded-2xl border p-3 text-left active:scale-[0.98] ${category === item ? 'bg-slate-900 border-slate-900 text-white' : 'bg-white border-slate-100 text-slate-600'}`}
                  >
                    <Icon className="w-4 h-4 mb-2" />
                    <p className="text-[11px] font-black">{item}</p>
                    <p className="mt-1 text-[8px] font-bold opacity-60">{categoryMeta[item].helper}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-2">
              <span className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">影响模块</span>
              <select
                value={module}
                onChange={(event) => setModule(event.target.value)}
                className="w-full rounded-2xl bg-white border border-slate-100 px-3 py-3 text-[12px] font-black text-slate-600 outline-none"
              >
                {modules.map(item => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <div className="rounded-2xl bg-racing-red/5 border border-racing-red/10 p-3">
              <CategoryIcon className="w-4 h-4 text-racing-red" />
              <p className="mt-2 text-[10px] font-black text-racing-red">{category}</p>
              <p className="mt-1 text-[8px] font-bold text-slate-400">{categoryMeta[category].helper}</p>
            </div>
          </div>

          <label className="space-y-2 block">
            <span className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">标题</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="例如：设备详情页需要一键纠错入口"
              className="w-full rounded-[1.5rem] bg-white border border-slate-100 px-4 py-3.5 text-[13px] font-bold text-slate-700 outline-none placeholder:text-slate-300 shadow-sm"
            />
          </label>

          <label className="space-y-2 block">
            <span className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">详细说明</span>
            <textarea
              value={detail}
              onChange={(event) => setDetail(event.target.value)}
              placeholder="请写清楚你遇到的问题、希望怎么改、为什么这对赛车迷或模拟玩家有价值。"
              className="w-full min-h-40 rounded-[1.75rem] bg-white border border-slate-100 px-4 py-4 text-[13px] font-bold text-slate-700 outline-none resize-none placeholder:text-slate-300 shadow-sm leading-relaxed"
            />
          </label>

          <label className="space-y-2 block">
            <span className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">标签</span>
            <div className="rounded-[1.5rem] bg-white border border-slate-100 px-4 py-3 flex items-center gap-3 shadow-sm">
              <Tag className="w-4 h-4 text-slate-300" />
              <input
                value={tags}
                onChange={(event) => setTags(event.target.value)}
                placeholder="移动端, 赛事, 收藏"
                className="flex-1 bg-transparent text-[12px] font-bold text-slate-700 outline-none placeholder:text-slate-300"
              />
            </div>
          </label>

          <button
            type="button"
            onClick={submitFeedback}
            className="w-full h-12 rounded-2xl bg-racing-red text-white text-[12px] font-black flex items-center justify-center gap-2 active:scale-[0.98] shadow-lg shadow-racing-red/15"
          >
            <Send className="w-4 h-4" />
            提交反馈
          </button>
        </section>

        {toast && <Toast message={toast} />}
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <BackTitle title="反馈与共创" description="把用户建议、问题、内容纠错和版本更新放在一个正式专区，让早期用户参与产品建设。" onBack={onBack} />

      <div className="grid grid-cols-3 gap-3">
        <FeedbackStat label="建议" value={String(items.length)} />
        <FeedbackStat label="已上线" value={String(items.filter(item => item.status === 'shipped').length)} />
        <FeedbackStat label="投票" value={String(items.reduce((sum, item) => sum + item.votes, 0))} />
      </div>

      <button
        type="button"
        onClick={() => setComposeOpen(true)}
        className="w-full glass-morphism rounded-[1.75rem] p-4 border border-white/80 shadow-premium text-left active:scale-[0.99] transition-all flex items-center gap-4"
      >
        <div className="w-12 h-12 rounded-2xl bg-racing-red text-white flex items-center justify-center shadow-lg shadow-racing-red/20">
          <Plus className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-[14px] font-display font-black italic text-slate-900">提交新建议或问题</h3>
          <p className="text-[10px] font-bold text-slate-400 mt-1">支持功能建议、问题反馈、内容纠错、体验优化和数据补充</p>
        </div>
      </button>

      <section className="space-y-3">
        <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
          {(['全部', ...categories] as Array<'全部' | FeedbackCategory>).map(item => (
            <button
              key={item}
              type="button"
              onClick={() => setSelectedCategory(item)}
              className={`px-4 py-2 rounded-full text-[10px] font-black whitespace-nowrap border ${selectedCategory === item ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-500 border-slate-100'}`}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
          {(['全部', 'received', 'reviewing', 'building', 'shipped', 'paused'] as Array<'全部' | FeedbackStatus>).map(item => (
            <button
              key={item}
              type="button"
              onClick={() => setSelectedStatus(item)}
              className={`px-4 py-2 rounded-full text-[10px] font-black whitespace-nowrap border ${selectedStatus === item ? 'bg-racing-red text-white border-racing-red' : 'bg-white text-slate-500 border-slate-100'}`}
            >
              {item === '全部' ? '全部状态' : statusConfig[item].label}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        {visibleItems.map(item => {
          const StatusIcon = statusConfig[item.status].icon;
          const CategoryIcon = categoryMeta[item.category].icon;
          const voted = votedIds.includes(item.id);

          return (
            <motion.article
              key={item.id}
              layout
              onClick={() => setSelectedItemId(item.id)}
              className="glass-morphism rounded-[1.75rem] p-4 border border-white/80 shadow-premium active:scale-[0.99] transition-all cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-100 text-[8px] font-black text-slate-500">
                      <CategoryIcon className="w-3 h-3 text-racing-red" />
                      {item.category}
                    </span>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[8px] font-black border ${statusConfig[item.status].className}`}>
                      <StatusIcon className="w-3 h-3" />
                      {statusConfig[item.status].label}
                    </span>
                  </div>
                  <h3 className="mt-3 text-[14px] font-display font-black italic text-slate-900 leading-snug">{item.title}</h3>
                  <p className="mt-2 text-[11px] font-bold text-slate-500 leading-relaxed line-clamp-2">{item.detail}</p>
                </div>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    toggleVote(item.id);
                  }}
                  className={`min-w-12 rounded-2xl px-2.5 py-2.5 border flex flex-col items-center gap-1 active:scale-95 ${voted ? 'bg-racing-red/5 border-racing-red/10 text-racing-red' : 'bg-white border-slate-100 text-slate-400'}`}
                >
                  <Heart className={`w-4 h-4 ${voted ? 'fill-racing-red/20' : ''}`} />
                  <span className="text-[9px] font-black mono-data">{item.votes}</span>
                </button>
              </div>
              <div className="mt-4 flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{item.module} · {item.time}</p>
                <div className="flex items-center gap-1.5 text-slate-400">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span className="text-[9px] font-black mono-data">{item.comments}</span>
                </div>
              </div>
            </motion.article>
          );
        })}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">更新日志 Roadmap</h3>
          <span className="text-[10px] font-bold text-slate-400">用户反馈驱动</span>
        </div>
        <div className="space-y-3">
          {releaseNotes.map(note => (
            <div key={note.version} className="rounded-[1.5rem] bg-white border border-slate-100 p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-black text-racing-blue uppercase tracking-widest">{note.version}</p>
                <Check className="w-4 h-4 text-green-500" />
              </div>
              <h4 className="mt-2 text-[13px] font-black text-slate-900">{note.title}</h4>
              <p className="mt-1 text-[11px] font-bold text-slate-500 leading-relaxed">{note.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {toast && <Toast message={toast} />}
    </div>
  );
}

function BackTitle({ title, description, onBack }: { title: string; description: string; onBack: () => void }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 px-1">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-2xl bg-white border border-slate-100 shadow-premium flex items-center justify-center active:scale-95"
          aria-label="返回"
        >
          <ArrowLeft className="w-4 h-4 text-slate-500" />
        </button>
        <div>
          <p className="text-[9px] font-black text-racing-red uppercase tracking-[0.18em]">Co-create</p>
          <h2 className="text-xl font-display font-black italic text-slate-900 mt-0.5">{title}</h2>
        </div>
      </div>
      <div className="glass-morphism rounded-[1.5rem] p-4 border border-white/80">
        <p className="text-[11px] font-bold text-slate-500 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

function FeedbackStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass-morphism rounded-2xl p-3 border border-white/80 shadow-premium min-h-20">
      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
      <p className="mt-3 text-lg font-display font-black italic text-slate-900 mono-data">{value}</p>
    </div>
  );
}

function Toast({ message }: { message: string }) {
  return (
    <div className="fixed left-0 right-0 bottom-28 z-[90] px-4 pointer-events-none">
      <div className="max-w-md mx-auto rounded-2xl bg-slate-900 text-white px-4 py-3 text-[11px] font-black flex items-center gap-2 shadow-2xl">
        <Check className="w-4 h-4 text-green-400" />
        {message}
      </div>
    </div>
  );
}
