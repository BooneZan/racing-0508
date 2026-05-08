import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronRight,
  Filter,
  Flag,
  Heart,
  ImagePlus,
  MessageCircle,
  PlusSquare,
  Send,
  Share2,
  Star,
  Tag,
  UserX,
  Users,
} from 'lucide-react';
import { useApp } from '../../AppContext';
import CommentThread, { type ThreadCommentSeed } from '../CommentThread';
import FeedbackCenter from '../FeedbackCenter';

type FeedTab = 'hot' | 'new' | 'following';

interface CommunityPostState {
  id: string;
  author: string;
  authorAvatar: string;
  title: string;
  content: string;
  likes: number;
  comments: number;
  type: string;
  time: string;
  tags: string[];
  structuredTags?: string[];
  attachments?: number;
}

const initialPosts: CommunityPostState[] = [
  {
    id: 'post-r12-r16',
    author: '模拟赛车手_零点',
    authorAvatar: 'https://api.dicebear.com/8.x/avataaars/svg?seed=midnight-driver',
    title: 'Moza R12 和 R16 手感差异真的那么大吗？',
    content: '最近想升级基座，目前在犹豫是直接上 16Nm 还是 12 就够了，主要跑 ACC，桌子空间也有限。',
    likes: 42,
    comments: 112,
    type: '求推荐',
    time: '2小时前',
    tags: ['Moza', '基座', '预算'],
    structuredTags: ['PC', '预算 5000']
  },
  {
    id: 'post-f1-monza-analysis',
    author: 'F1视角_Insight',
    authorAvatar: 'https://api.dicebear.com/8.x/avataaars/svg?seed=f1-insight',
    title: '深度解析：维斯塔潘在蒙扎的速度优势来自哪里',
    content: '从目前的 GPS 遥感数据看，红牛在出口加速阶段的牵引力依然是独一档的存在，但低阻尾翼让法拉利在直道上追回了一部分。',
    likes: 256,
    comments: 48,
    type: '解析',
    time: '5小时前',
    tags: ['F1', '蒙扎', '技术'],
    structuredTags: ['Monza GT3']
  },
  {
    id: 'post-acc-night-race',
    author: 'Intake 联赛组',
    authorAvatar: 'https://api.dicebear.com/8.x/avataaars/svg?seed=intake-league',
    title: 'ACC 蒙扎夜赛招募：新手组和进阶组分开跑',
    content: '今晚 20:30 开练习房，正赛 22:00 发车。新手组开放辅助，进阶组固定 GT3，赛后会生成战报和复盘帖。',
    likes: 128,
    comments: 76,
    type: '联赛招募',
    time: '今天',
    tags: ['ACC', '联赛', '蒙扎'],
    structuredTags: ['ACC', 'Monza GT3'],
    attachments: 1
  }
];

const starterComments: Record<string, ThreadCommentSeed[]> = {
  'post-r12-r16': [
    { user: 'RigLab_老高', role: '设备玩家', text: '如果桌面固定不够硬，R12 反而更舒服，先把踏板和座椅稳定性做好。', time: '16分钟前', likes: 36 },
    { user: 'MonzaLateBraker', role: '模拟车手', text: '我从 R9 到 R12 提升明显，但 R16 更像是 rig 稳定后再考虑。', time: '42分钟前', likes: 22 }
  ],
  'post-f1-monza-analysis': [
    { user: 'DataDelta', role: '数据党', text: '出口加速那段确实明显，尤其二号减速弯出来。', time: '28分钟前', likes: 18 }
  ],
  'post-acc-night-race': [
    { user: 'Aiboo Racing', role: '联赛报名', text: '新手组可以先开放理想线吗？我想拉几个朋友来试。', time: '刚刚', likes: 9 }
  ]
};

const structureOptions = [
  { label: '游戏平台', value: 'PC' },
  { label: '设备品牌', value: 'Moza' },
  { label: '预算段', value: '预算 5000' },
  { label: '赛道/车型', value: 'Monza GT3' },
];

function readStoredPosts() {
  try {
    const stored = window.localStorage.getItem('intake.communityPosts');
    return stored ? JSON.parse(stored) as CommunityPostState[] : initialPosts;
  } catch {
    return initialPosts;
  }
}

export default function CommunityView() {
  const { toggleSavedItem, isSavedItem, routeIntent, clearRouteIntent } = useApp();
  const trendingTags = ['赛后谈', '模拟调校', '蒙扎事故', '外设晒单', '周中闲聊'];
  const postTypes = ['设备评测', '求推荐', '设置分享', '圈速复盘', '联赛招募', '问题求助'];
  const [composerOpen, setComposerOpen] = useState(false);
  const [postType, setPostType] = useState(postTypes[0]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('ACC, Moza, GT3');
  const [selectedStructure, setSelectedStructure] = useState<string[]>([]);
  const [attachmentCount, setAttachmentCount] = useState(0);
  const [posts, setPosts] = useState<CommunityPostState[]>(() => readStoredPosts());
  const [activeFeed, setActiveFeed] = useState<FeedTab>('hot');
  const [selectedTag, setSelectedTag] = useState('');
  const [selectedPostType, setSelectedPostType] = useState('');
  const [selectedPost, setSelectedPost] = useState<CommunityPostState | null>(null);
  const [likedPosts, setLikedPosts] = useState<string[]>([]);
  const [followedAuthors, setFollowedAuthors] = useState<string[]>(['F1视角_Insight']);
  const [shareToast, setShareToast] = useState('');
  const [scoreOpen, setScoreOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackInitialMode, setFeedbackInitialMode] = useState<'list' | 'compose'>('list');
  const [reportedPosts, setReportedPosts] = useState<string[]>([]);
  const [blockedAuthors, setBlockedAuthors] = useState<string[]>([]);
  const [communityScores, setCommunityScores] = useState<Record<string, number>>({});

  useEffect(() => {
    try {
      window.localStorage.setItem('intake.communityPosts', JSON.stringify(posts));
    } catch {
      // Prototype storage only.
    }
  }, [posts]);

  useEffect(() => {
    if (routeIntent?.view !== 'community') return;

    if (routeIntent.kind === 'post') {
      const target = posts.find(post => post.id === routeIntent.id);
      if (target) setSelectedPost(target);
    }

    if (routeIntent.kind === 'compose') {
      setPostType('求推荐');
      setTitle('');
      setContent(routeIntent.id ? `我想根据这些条件配一套模拟设备：${routeIntent.id}。预算、空间、噪音和平台需求如下：` : '');
      setTags(routeIntent.id || '设备咨询, 求推荐');
      setSelectedStructure(routeIntent.id ? routeIntent.id.split(',').map(tag => tag.trim()).filter(Boolean) : []);
      setComposerOpen(true);
      setFilterOpen(false);
      setSelectedPost(null);
    }

    if (routeIntent.kind === 'feedback') {
      setFeedbackInitialMode(routeIntent.id === 'compose' ? 'compose' : 'list');
      setFeedbackOpen(true);
      setComposerOpen(false);
      setFilterOpen(false);
      setScoreOpen(false);
      setSelectedPost(null);
    }

    clearRouteIntent();
  }, [routeIntent, posts, clearRouteIntent]);

  const visiblePosts = posts
    .filter(post => !blockedAuthors.includes(post.author))
    .filter(post => !selectedTag || post.tags.includes(selectedTag) || post.title.includes(selectedTag) || post.content.includes(selectedTag))
    .filter(post => !selectedPostType || post.type === selectedPostType)
    .filter(post => activeFeed !== 'following' || followedAuthors.includes(post.author))
    .slice()
    .sort((a, b) => activeFeed === 'hot' ? b.likes - a.likes : 0);

  const toggleStructure = (value: string) => {
    const currentStructured = new Set(selectedStructure);
    const next = selectedStructure.includes(value)
      ? selectedStructure.filter(item => item !== value)
      : [...selectedStructure, value];
    setSelectedStructure(next);
    const manualTags = tags.split(',').map(tag => tag.trim()).filter(tag => tag && !currentStructured.has(tag) && tag !== value);
    const merged = Array.from(new Set([...manualTags, ...next]));
    setTags(merged.join(', '));
  };

  const publishPost = () => {
    if (!title.trim() || !content.trim()) return;
    const nextPost: CommunityPostState = {
      id: `post-local-${Date.now()}`,
      author: 'Aiboo Racing',
      authorAvatar: 'https://api.dicebear.com/8.x/avataaars/svg?seed=AibooRacing',
      title: title.trim(),
      content: content.trim(),
      likes: 0,
      comments: 0,
      type: postType,
      time: '刚刚',
      tags: tags.split(',').map(tag => tag.trim()).filter(Boolean),
      structuredTags: selectedStructure,
      attachments: attachmentCount
    };
    setPosts(previous => [
      nextPost,
      ...previous
    ]);
    setTitle('');
    setContent('');
    setTags('ACC, Moza, GT3');
    setPostType(postTypes[0]);
    setSelectedStructure([]);
    setAttachmentCount(0);
    setComposerOpen(false);
    setActiveFeed('new');
  }

  const toggleLike = (postId: string) => {
    const liked = likedPosts.includes(postId);
    setLikedPosts(previous => liked ? previous.filter(id => id !== postId) : [...previous, postId]);
    setPosts(previous => previous.map(post => post.id === postId ? { ...post, likes: post.likes + (liked ? -1 : 1) } : post));
    setSelectedPost(previous => previous?.id === postId ? { ...previous, likes: previous.likes + (liked ? -1 : 1) } : previous);
  };

  const toggleFollow = (author: string) => {
    setFollowedAuthors(previous => previous.includes(author) ? previous.filter(item => item !== author) : [...previous, author]);
  };

  const savePost = (post: CommunityPostState) => {
    toggleSavedItem({
      id: `post-${post.id}`,
      title: post.title,
      type: 'post',
      meta: `${post.type} · ${post.author}`
    });
  };

  const sharePost = (post: CommunityPostState) => {
    void navigator.clipboard?.writeText(`INTAKE RACING 社区 · ${post.title}`);
    setShareToast('帖子分享链接已准备好');
    window.setTimeout(() => setShareToast(''), 1500);
  };

  const reportPost = (post: CommunityPostState) => {
    setReportedPosts(previous => previous.includes(post.id) ? previous : [...previous, post.id]);
    setShareToast('已收到举报，内容会进入审核队列');
    window.setTimeout(() => setShareToast(''), 1500);
  };

  const blockAuthor = (author: string) => {
    setBlockedAuthors(previous => previous.includes(author) ? previous : [...previous, author]);
    setSelectedPost(null);
    setShareToast('已屏蔽该作者，信息流会自动过滤');
    window.setTimeout(() => setShareToast(''), 1500);
  };

  const handleThreadCommentAdded = (postId: string) => {
    setPosts(previous => previous.map(post => post.id === postId ? { ...post, comments: post.comments + 1 } : post));
    setSelectedPost(previous => previous?.id === postId ? { ...previous, comments: previous.comments + 1 } : previous);
  };

  const resetCommunityFilters = () => {
    setSelectedTag('');
    setSelectedPostType('');
    setActiveFeed('hot');
  };

  if (composerOpen) {
    return (
      <div className="fixed inset-0 z-[120] bg-[#F8FAFC] overflow-y-auto">
        <div className="max-w-md mx-auto px-4 pt-5 pb-28 space-y-5">
        <div className="flex items-center gap-3 px-1">
          <button
            onClick={() => setComposerOpen(false)}
            className="w-10 h-10 rounded-2xl bg-white border border-slate-100 shadow-premium flex items-center justify-center active:scale-95"
            aria-label="返回社区"
          >
            <ArrowLeft className="w-4 h-4 text-slate-500" />
          </button>
          <div>
            <p className="text-[9px] font-black text-racing-red uppercase tracking-[0.18em]">Create Post</p>
            <h2 className="text-xl font-display font-black italic text-slate-900 mt-0.5">发布内容</h2>
          </div>
        </div>

        <div className="glass-morphism rounded-[1.5rem] p-3.5 border border-white/80">
          <p className="text-[11px] font-bold text-slate-500 leading-relaxed">
            按结构化方式发布，设备、游戏、赛道、车型和联赛内容会更容易被搜索和沉淀。
          </p>
        </div>

        <section className="space-y-3">
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">内容类型</h3>
          <div className="grid grid-cols-3 gap-2">
            {postTypes.map(type => (
              <button
                key={type}
                onClick={() => setPostType(type)}
                className={`min-h-10 rounded-2xl px-2 text-[10px] font-black border transition-all ${postType === type ? 'bg-slate-900 text-white border-slate-900 shadow-xl' : 'bg-white text-slate-500 border-slate-100'}`}
              >
                {type}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">标题</label>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="例如：5000 预算怎么配第一套直驱？"
            className="w-full rounded-[1.5rem] bg-white border border-slate-100 px-4 py-3.5 text-[13px] font-bold text-slate-700 outline-none placeholder:text-slate-300 shadow-sm"
          />
        </section>

        <section className="space-y-3">
          <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">正文</label>
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="写清预算、平台、常玩游戏、当前设备、目标问题。越结构化，越容易得到有效回复。"
            className="w-full min-h-44 rounded-[1.75rem] bg-white border border-slate-100 px-4 py-4 text-[13px] font-bold text-slate-700 outline-none resize-none placeholder:text-slate-300 shadow-sm leading-relaxed"
          />
        </section>

        <section className="space-y-3">
          <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">标签</label>
          <div className="rounded-[1.5rem] bg-white border border-slate-100 px-4 py-3 flex items-center gap-3 shadow-sm">
            <Tag className="w-4 h-4 text-slate-300" />
            <input
              value={tags}
              onChange={(event) => setTags(event.target.value)}
              placeholder="ACC, Moza, GT3"
              className="flex-1 bg-transparent text-[12px] font-bold text-slate-700 outline-none placeholder:text-slate-300"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {structureOptions.map(item => (
              <button
                key={item.label}
                onClick={() => toggleStructure(item.value)}
                className={`rounded-2xl border py-3 text-[10px] font-black shadow-sm active:scale-95 transition-all ${selectedStructure.includes(item.value) ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-500 border-slate-100'}`}
              >
                {item.label}
              </button>
            ))}
          </div>
          {selectedStructure.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {selectedStructure.map(item => (
                <span key={item} className="px-3 py-1.5 rounded-full bg-racing-red/5 border border-racing-red/10 text-[9px] font-black text-racing-red">
                  {item}
                </span>
              ))}
            </div>
          )}
        </section>

        <button
          type="button"
          onClick={() => setAttachmentCount(count => count + 1)}
          className={`w-full rounded-[1.5rem] border border-dashed py-5 text-[11px] font-black flex items-center justify-center gap-2 active:scale-[0.99] transition-all ${attachmentCount > 0 ? 'border-racing-blue/20 bg-racing-blue/5 text-racing-blue' : 'border-slate-200 bg-white/70 text-slate-400'}`}
        >
          <ImagePlus className="w-4 h-4" />
          {attachmentCount > 0 ? `已添加 ${attachmentCount} 个附件` : '添加图片 / 回放 / 遥测图'}
        </button>

        <button
          type="button"
          onClick={publishPost}
          disabled={!title.trim() || !content.trim()}
          className="sticky bottom-5 w-full h-12 rounded-2xl bg-racing-red text-white text-[12px] font-black flex items-center justify-center gap-2 shadow-xl shadow-racing-red/20 active:scale-[0.98] disabled:bg-slate-300 disabled:shadow-none"
        >
          发布 <Send className="w-4 h-4" />
        </button>
        </div>
      </div>
    );
  };

  if (feedbackOpen) {
    return (
      <FeedbackCenter
        initialMode={feedbackInitialMode}
        onBack={() => {
          setFeedbackOpen(false);
          setFeedbackInitialMode('list');
        }}
      />
    );
  }

  if (selectedPost) {
    return (
      <div className="space-y-5 pb-20">
        <button
          onClick={() => setSelectedPost(null)}
          className="flex items-center gap-2 text-[11px] font-black text-slate-500 active:text-racing-red"
        >
          <ArrowLeft className="w-4 h-4" /> 返回社区
        </button>

        <div className="glass-morphism rounded-[2rem] p-5 space-y-5 shadow-premium border border-white/80">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <img src={selectedPost.authorAvatar} alt="" className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200" />
              <div className="min-w-0">
                <p className="text-[10px] font-black text-racing-red uppercase tracking-[0.25em]">{selectedPost.type}</p>
                <h3 className="text-[14px] font-black text-slate-900 truncate">{selectedPost.author}</h3>
                <p className="text-[9px] font-bold text-slate-400 mt-1">{selectedPost.time}</p>
              </div>
            </div>
            <button
              onClick={() => toggleFollow(selectedPost.author)}
              className={`shrink-0 rounded-2xl px-3 py-2 text-[10px] font-black border active:scale-95 ${followedAuthors.includes(selectedPost.author) ? 'bg-racing-blue/5 border-racing-blue/10 text-racing-blue' : 'bg-white border-slate-100 text-slate-500'}`}
            >
              {followedAuthors.includes(selectedPost.author) ? '已关注' : '关注'}
            </button>
          </div>

          <div className="space-y-3">
            <h2 className="text-[22px] font-display font-black italic text-slate-900 leading-tight">{selectedPost.title}</h2>
            <p className="text-[13px] font-bold text-slate-600 leading-relaxed">{selectedPost.content}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {selectedPost.tags.map(tag => (
              <span key={tag} className="px-3 py-1.5 rounded-full bg-slate-100 text-[9px] font-bold text-slate-500 border border-slate-200">
                #{tag}
              </span>
            ))}
          </div>

          {((selectedPost.structuredTags?.length || 0) > 0 || (selectedPost.attachments || 0) > 0) && (
            <div className="rounded-[1.5rem] bg-white border border-slate-100 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">结构化信息</p>
                {(selectedPost.attachments || 0) > 0 && (
                  <span className="text-[9px] font-black text-racing-blue">{selectedPost.attachments} 个附件</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedPost.structuredTags?.map(tag => (
                  <span key={tag} className="px-3 py-1.5 rounded-full bg-racing-red/5 border border-racing-red/10 text-[9px] font-black text-racing-red">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <button onClick={() => toggleLike(selectedPost.id)} className={`rounded-2xl py-3 flex items-center justify-center gap-2 border ${likedPosts.includes(selectedPost.id) ? 'bg-racing-red/5 border-racing-red/10 text-racing-red' : 'bg-white border-slate-100 text-slate-500'}`}>
              <Heart className={`w-4 h-4 ${likedPosts.includes(selectedPost.id) ? 'fill-racing-red/20' : ''}`} />
              <span className="text-[10px] font-black">{selectedPost.likes}</span>
            </button>
            <button onClick={() => savePost(selectedPost)} className={`rounded-2xl py-3 flex items-center justify-center gap-2 border ${isSavedItem(`post-${selectedPost.id}`) ? 'bg-racing-red/5 border-racing-red/10 text-racing-red' : 'bg-white border-slate-100 text-slate-500'}`}>
              <Bookmark className="w-4 h-4" />
              <span className="text-[10px] font-black">{isSavedItem(`post-${selectedPost.id}`) ? '已收藏' : '收藏'}</span>
            </button>
            <button onClick={() => sharePost(selectedPost)} className="rounded-2xl py-3 flex items-center justify-center gap-2 bg-white border border-slate-100 text-slate-500">
              <Share2 className="w-4 h-4" />
              <span className="text-[10px] font-black">分享</span>
            </button>
          </div>
        </div>

          <div className="rounded-[1.5rem] bg-white/80 border border-slate-100 p-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => reportPost(selectedPost)}
              className={`rounded-2xl py-3 flex items-center justify-center gap-2 border text-[10px] font-black active:scale-[0.98] ${reportedPosts.includes(selectedPost.id) ? 'bg-amber-50 border-amber-100 text-amber-600' : 'bg-white border-slate-100 text-slate-500'}`}
            >
              <Flag className="w-4 h-4" />
              {reportedPosts.includes(selectedPost.id) ? '已举报' : '举报内容'}
            </button>
            <button
              type="button"
              onClick={() => blockAuthor(selectedPost.author)}
              className="rounded-2xl py-3 flex items-center justify-center gap-2 bg-white border border-slate-100 text-[10px] font-black text-slate-500 active:scale-[0.98]"
            >
              <UserX className="w-4 h-4" />
              屏蔽作者
            </button>
          </div>

        <CommentThread
          contentId={`community-${selectedPost.id}`}
          title="帖子评论"
          displayCount={selectedPost.comments}
          initialComments={starterComments[selectedPost.id] || []}
          onCommentAdded={() => handleThreadCommentAdded(selectedPost.id)}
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

  if (scoreOpen) {
    return (
      <div className="space-y-5 pb-20">
        <button
          onClick={() => setScoreOpen(false)}
          className="flex items-center gap-2 text-[11px] font-black text-slate-500 active:text-racing-red"
        >
          <ArrowLeft className="w-4 h-4" /> 返回社区
        </button>

        <div className="glass-morphism rounded-[2rem] p-5 border border-white/80 shadow-premium">
          <p className="text-[10px] font-black text-racing-red uppercase tracking-[0.25em]">Driver Ratings</p>
          <h2 className="text-[22px] font-display font-black italic text-slate-900 mt-1">意大利站大众评分</h2>
          <p className="text-[12px] font-bold text-slate-500 leading-relaxed mt-3">
            给车手、车队策略和维修墙打分，评分会汇总到本场大众热榜。
          </p>
        </div>

        <div className="space-y-3">
          {['Charles Leclerc', 'Lando Norris', 'Oscar Piastri', 'Max Verstappen', 'Ferrari Strategy', 'McLaren Pitwall'].map((target, index) => (
            <div key={target} className="glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[12px] font-black text-slate-900">{target}</p>
                  <p className="text-[9px] font-bold text-slate-400 mt-1">{index < 4 ? '车手评分' : '车队/策略评分'}</p>
                </div>
                <div className="flex items-center gap-1 text-racing-red">
                  <Star className="w-4 h-4 fill-racing-red/20" />
                  <span className="text-[13px] font-black mono-data">{communityScores[target] || (9.1 - index * 0.3).toFixed(1)}</span>
                </div>
              </div>
              <div className="flex gap-2">
                {[6, 7, 8, 9, 10].map(score => (
                  <button
                    key={score}
                    onClick={() => setCommunityScores(previous => ({ ...previous, [target]: score }))}
                    className={`flex-1 rounded-xl py-2 text-[10px] font-black border ${communityScores[target] === score ? 'bg-racing-red text-white border-racing-red' : 'bg-white text-slate-500 border-slate-100'}`}
                  >
                    {score}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (filterOpen) {
    return (
      <div className="space-y-5 pb-20">
        <button
          onClick={() => setFilterOpen(false)}
          className="flex items-center gap-2 text-[11px] font-black text-slate-500 active:text-racing-red"
        >
          <ArrowLeft className="w-4 h-4" /> 返回社区
        </button>

        <div className="glass-morphism rounded-[2rem] p-5 border border-white/80 shadow-premium">
          <p className="text-[10px] font-black text-racing-red uppercase tracking-[0.25em]">Community Filter</p>
          <h2 className="text-[22px] font-display font-black italic text-slate-900 mt-1">筛选讨论</h2>
          <p className="text-[12px] font-bold text-slate-500 leading-relaxed mt-3">
            按内容类型、热门话题和信息流排序筛选，筛完回到社区列表查看对应帖子。
          </p>
        </div>

        <section className="space-y-3">
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">信息流</h3>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'hot', label: '最火热' },
              { id: 'new', label: '最新发布' },
              { id: 'following', label: '我的关注' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveFeed(tab.id as FeedTab)}
                className={`min-h-11 rounded-2xl text-[10px] font-black border ${activeFeed === tab.id ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-500 border-slate-100'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">内容类型</h3>
          <div className="grid grid-cols-3 gap-2">
            {postTypes.map(type => (
              <button
                key={type}
                onClick={() => setSelectedPostType(selectedPostType === type ? '' : type)}
                className={`min-h-11 rounded-2xl px-2 text-[10px] font-black border ${selectedPostType === type ? 'bg-racing-red text-white border-racing-red' : 'bg-white text-slate-500 border-slate-100'}`}
              >
                {type}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">热门话题</h3>
          <div className="flex flex-wrap gap-2">
            {[...trendingTags, ...structureOptions.map(item => item.value)].map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(selectedTag === tag ? '' : tag)}
                className={`px-4 py-3 rounded-full text-[10px] font-black border ${selectedTag === tag ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-500 border-slate-100'}`}
              >
                #{tag}
              </button>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={resetCommunityFilters}
            className="h-11 rounded-2xl bg-white border border-slate-100 text-[11px] font-black text-slate-500 active:scale-[0.98]"
          >
            重置筛选
          </button>
          <button
            onClick={() => setFilterOpen(false)}
            className="h-11 rounded-2xl bg-slate-900 text-white text-[11px] font-black active:scale-[0.98]"
          >
            查看 {visiblePosts.length} 条
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      <div className="px-1">
         <div className="bg-white rounded-2xl p-4 flex items-center justify-between border border-slate-100 shadow-sm group active:scale-[0.98] transition-all cursor-pointer">
            <div className="flex items-center gap-3">
               <div className="w-11 h-11 rounded-xl bg-racing-red/5 flex flex-col items-center justify-center border border-racing-red/10">
                  <span className="text-sm font-black text-racing-red italic leading-none">8.8</span>
                  <span className="text-[7px] text-slate-400 font-bold uppercase tracking-tight mt-0.5">Score</span>
               </div>
               <div>
                  <h3 className="text-xs font-bold text-slate-900">Global Consensus 大众口碑</h3>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">意大利站 · 1.4k 车迷正在评分</p>
               </div>
            </div>
            <button
              onClick={() => setScoreOpen(true)}
              className="flex items-center gap-1.5 text-[9px] font-black text-racing-red uppercase tracking-widest px-4 py-2 bg-racing-red/5 rounded-xl border border-racing-red/10 group-hover:bg-racing-red group-hover:text-white transition-all"
            >
               立即参与 <ChevronRight className="w-3 h-3" />
            </button>
         </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            setFeedbackInitialMode('list');
            setFeedbackOpen(true);
          }}
          className="glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium text-left active:scale-[0.98] transition-all"
        >
          <div className="w-10 h-10 rounded-2xl bg-racing-red/5 border border-racing-red/10 flex items-center justify-center">
            <MessageCircle className="w-4 h-4 text-racing-red" />
          </div>
          <h3 className="mt-3 text-[13px] font-display font-black italic text-slate-900">反馈专区</h3>
          <p className="mt-1 text-[9px] font-bold text-slate-400 leading-relaxed">提建议、报问题、纠错资料，看官方处理状态</p>
        </button>
        <button
          type="button"
          onClick={() => {
            setFeedbackInitialMode('compose');
            setFeedbackOpen(true);
          }}
          className="glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium text-left active:scale-[0.98] transition-all"
        >
          <div className="w-10 h-10 rounded-2xl bg-racing-blue/5 border border-racing-blue/10 flex items-center justify-center">
            <PlusSquare className="w-4 h-4 text-racing-blue" />
          </div>
          <h3 className="mt-3 text-[13px] font-display font-black italic text-slate-900">共创建议</h3>
          <p className="mt-1 text-[9px] font-bold text-slate-400 leading-relaxed">把想法写成可投票、可跟进的产品需求</p>
        </button>
      </div>

      <div className="space-y-4">
         <div className="flex items-center justify-between px-1">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">热门话题 Trending</h3>
            {(selectedTag || selectedPostType) && (
              <button onClick={resetCommunityFilters} className="text-[10px] font-black text-racing-red">清除筛选</button>
            )}
         </div>
         <div className="flex gap-3 overflow-x-auto no-scrollbar -mx-4 px-6 pb-2">
            {trendingTags.map(tag => (
               <button
                 key={tag}
                  onClick={() => setSelectedTag(selectedTag === tag ? '' : tag)}
                 className={`px-5 py-3 glass-morphism rounded-full text-[10px] font-bold whitespace-nowrap active:scale-95 transition-all border shadow-sm ${selectedTag === tag ? 'bg-slate-900 text-white border-slate-900' : 'border-slate-200/50 hover:border-slate-300 text-slate-700'}`}
               >
                  #{tag}
               </button>
            ))}
         </div>
      </div>

      <div className="flex items-center justify-between px-2 pt-2">
        <div className="flex gap-8">
          {[
            { id: 'hot', label: '最火热' },
            { id: 'new', label: '最新发布' },
            { id: 'following', label: '我的关注' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveFeed(tab.id as FeedTab)}
              className={`text-[11px] font-bold pb-3 transition-colors ${activeFeed === tab.id ? 'border-b-2 border-racing-red text-slate-900' : 'text-slate-400'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button onClick={() => setFilterOpen(true)} className="p-2 glass-morphism rounded-xl border border-slate-200 active:scale-95" aria-label="打开社区筛选">
            <Filter className="w-4 h-4 text-slate-500" />
        </button>
      </div>

      {(selectedTag || selectedPostType) && (
        <div className="flex flex-wrap gap-2 px-2">
          {selectedPostType && (
            <span className="px-3 py-1.5 rounded-full bg-racing-red/5 border border-racing-red/10 text-[9px] font-black text-racing-red">
              类型：{selectedPostType}
            </span>
          )}
          {selectedTag && (
            <span className="px-3 py-1.5 rounded-full bg-slate-900 text-white text-[9px] font-black">
              #{selectedTag}
            </span>
          )}
        </div>
      )}

      <div className="space-y-4">
        {visiblePosts.map((post) => (
          <div
            key={post.id}
            onClick={() => setSelectedPost(post)}
            className="w-full glass-morphism rounded-[1.75rem] p-5 space-y-3.5 group cursor-pointer active:scale-[0.99] transition-all border border-white/80 shadow-premium text-left"
          >
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 shadow-inner flex items-center justify-center overflow-hidden flex-none">
                       <img src={post.authorAvatar} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] font-black text-slate-700 uppercase tracking-tight block leading-none truncate">{post.author}</span>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1 block leading-none">{post.time}</span>
                    </div>
                </div>
                <span className="px-2.5 py-1 bg-slate-900 rounded-lg text-[8px] text-white font-black uppercase tracking-widest">{post.type}</span>
            </div>
            <div className="space-y-2">
                <h4 className="font-display font-black text-[15px] leading-snug text-slate-900 group-active:text-racing-red transition-colors italic uppercase">{post.title}</h4>
                <p className="text-[13px] text-slate-500 line-clamp-2 leading-relaxed font-medium">{post.content}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {post.tags.map(tag => (
                <span key={tag} className="px-2.5 py-1 rounded-full bg-slate-100 text-[9px] font-bold text-slate-500 border border-slate-200">
                  #{tag}
                </span>
              ))}
            </div>
            {((post.structuredTags?.length || 0) > 0 || (post.attachments || 0) > 0) && (
              <div className="flex flex-wrap gap-2">
                {post.structuredTags?.slice(0, 3).map(tag => (
                  <span key={tag} className="px-2.5 py-1 rounded-full bg-racing-red/5 text-[9px] font-black text-racing-red border border-racing-red/10">
                    {tag}
                  </span>
                ))}
                {(post.attachments || 0) > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-racing-blue/5 text-[9px] font-black text-racing-blue border border-racing-blue/10">
                    {post.attachments} 个附件
                  </span>
                )}
              </div>
            )}
            <div className="flex items-center gap-5 pt-3.5 border-t border-slate-100">
                <div className="flex items-center gap-2 text-slate-400">
                    <MessageCircle className="w-4 h-4" />
                    <span className="text-[11px] font-black mono-data">{post.comments}</span>
                </div>
                <button
                  onClick={(event) => {
                    event.stopPropagation();
                    toggleLike(post.id);
                  }}
                  className={`flex items-center gap-2 ${likedPosts.includes(post.id) ? 'text-racing-red' : 'text-slate-400'}`}
                >
                    <Heart className={`w-4 h-4 ${likedPosts.includes(post.id) ? 'fill-racing-red/20' : ''}`} />
                    <span className="text-[11px] font-black mono-data">{post.likes}</span>
                </button>
                <div className="flex-1" />
                <button
                  onClick={(event) => {
                    event.stopPropagation();
                    savePost(post);
                  }}
                  className={`w-8 h-8 rounded-full flex items-center justify-center border transition-colors ${isSavedItem(`post-${post.id}`) ? 'bg-racing-red/5 border-racing-red/10 text-racing-red' : 'bg-slate-50 border-slate-100 text-slate-400'}`}
                  aria-label="收藏帖子"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={(event) => {
                    event.stopPropagation();
                    sharePost(post);
                  }}
                  className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100 text-slate-400"
                  aria-label="分享帖子"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>
            </div>
          </div>
        ))}
        {visiblePosts.length === 0 && (
          <div className="glass-morphism rounded-[1.75rem] p-6 border border-dashed border-slate-200 text-center">
            <Users className="w-7 h-7 text-slate-300 mx-auto" />
            <p className="text-[12px] font-black text-slate-500 mt-3">这里暂时没有匹配内容</p>
            <p className="text-[10px] font-bold text-slate-400 mt-1">换个话题，或者发布一条新的讨论。</p>
          </div>
        )}
      </div>

      <div className="fixed bottom-28 right-6 z-50">
          <button type="button" aria-label="发布帖子" onClick={() => setComposerOpen(true)} className="w-14 h-14 bg-racing-red text-white font-black rounded-2xl flex items-center justify-center shadow-xl shadow-racing-red/20 active:scale-95 transition-all border border-white/40">
              <PlusSquare className="w-6 h-6" />
          </button>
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
