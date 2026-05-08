import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Bookmark, Camera, Check, Gamepad2, Gauge, Languages, Lightbulb, MessageSquare, Pencil, Plus, Save, Shield, Trash2, Trophy, User, Wrench, X } from 'lucide-react';
import { useApp } from '../../AppContext';
import { SavedItem } from '../../types';
import { ui } from '../../i18n';

export default function ProfileView() {
  const { userProfile, setUserProfile, savedItems, removeSavedItem, openRoute, language, setLanguage } = useApp();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(userProfile);
  const [newGear, setNewGear] = useState('');
  const [newGame, setNewGame] = useState('');
  const [profileToast, setProfileToast] = useState('');
  const [savedFilter, setSavedFilter] = useState<'all' | SavedItem['type']>('all');
  const filteredSavedItems = savedFilter === 'all' ? savedItems : savedItems.filter(item => item.type === savedFilter);

  useEffect(() => {
    if (!editing) setDraft(userProfile);
  }, [editing, userProfile]);

  const showProfileToast = (message: string) => {
    setProfileToast(message);
    window.setTimeout(() => setProfileToast(''), 1500);
  };

  const saveProfile = () => {
    setUserProfile({
      ...draft,
      name: draft.name.trim() || userProfile.name,
      handle: draft.handle.trim() || userProfile.handle,
      avatar: draft.avatar.trim() || userProfile.avatar,
      team: draft.team.trim() || userProfile.team,
      bestLap: draft.bestLap.trim() || userProfile.bestLap,
      bio: draft.bio.trim() || userProfile.bio,
    });
    setEditing(false);
    showProfileToast('个人主页已保存');
  };

  const startEditing = () => {
    setDraft(userProfile);
    setEditing(true);
  };

  const cancelEditing = () => {
    setDraft(userProfile);
    setNewGear('');
    setNewGame('');
    setEditing(false);
    showProfileToast('已取消编辑');
  };

  const addGear = () => {
    const value = newGear.trim();
    if (!value) return;
    setDraft({ ...draft, rig: [...draft.rig, value] });
    setNewGear('');
  };

  const removeGear = (targetIndex: number) => {
    setDraft({ ...draft, rig: draft.rig.filter((_, index) => index !== targetIndex) });
  };

  const addGame = () => {
    const value = newGame.trim();
    if (!value || draft.favoriteGames.includes(value)) return;
    setDraft({ ...draft, favoriteGames: [...draft.favoriteGames, value] });
    setNewGame('');
  };

  const removeGame = (game: string) => {
    setDraft({ ...draft, favoriteGames: draft.favoriteGames.filter(item => item !== game) });
  };

  const openSavedItem = (item: SavedItem) => {
    if (item.type === 'news') {
      openRoute({ view: 'home', kind: 'news', id: item.id.replace(/^news-/, '') });
      return;
    }
    if (item.type === 'post') {
      openRoute({ view: 'community', kind: 'post', id: item.id.replace(/^post-/, '') });
      return;
    }
    if (item.type === 'race') {
      openRoute({ view: 'races', kind: 'race', id: item.id.replace(/^race-/, '').replace(/^saved-race-/, ''), tab: 'schedule' });
      return;
    }
    if (item.id.startsWith('game-')) {
      openRoute({ view: 'gear', kind: 'game', id: item.id.replace(/^game-/, '') });
      return;
    }
    if (item.id.startsWith('gear-')) {
      openRoute({ view: 'gear', kind: 'gear', id: item.id.replace(/^gear-/, '') });
      return;
    }
    if (item.id.startsWith('saved-equipment-')) {
      openRoute({ view: 'gear', kind: 'gear', id: `eq-${item.id.replace(/^saved-equipment-/, '')}` });
      return;
    }
    openRoute({ view: 'gear', kind: 'setup', id: item.id });
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="glass-morphism rounded-[1.75rem] p-4 border border-white/80 shadow-premium overflow-hidden relative">
        <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-racing-red/5 blur-2xl" />
        <div className="relative z-10 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative">
              <div className="w-14 h-14 rounded-[1.35rem] overflow-hidden border-2 border-white shadow-xl bg-slate-100">
                <img src={draft.avatar} alt="" className="w-full h-full object-cover" />
              </div>
              <div className="absolute -right-1 -bottom-1 w-7 h-7 rounded-xl bg-slate-900 text-white border-2 border-white flex items-center justify-center shadow-lg">
                <Camera className="w-3 h-3" />
              </div>
            </div>
            <div className="min-w-0">
              <p className="text-[9px] font-black text-racing-blue uppercase tracking-[0.2em]">{draft.level}</p>
              {editing ? (
                <input
                  value={draft.name}
                  onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                  className="mt-1.5 w-full bg-white rounded-xl border border-slate-100 px-3 py-2 text-[16px] font-black italic text-slate-900 outline-none"
                />
              ) : (
                <h2 className="mt-1.5 text-lg font-display font-black italic text-slate-900 truncate">{userProfile.name}</h2>
              )}
              <p className="mt-1 text-[11px] font-bold text-slate-400">{draft.handle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => editing ? saveProfile() : startEditing()}
            className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-xl active:scale-95 transition-all flex-none"
            aria-label={editing ? '保存资料' : '编辑资料'}
          >
            {editing ? <Save className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
          </button>
        </div>

        {profileToast && (
          <div className="relative z-10 mt-4 rounded-2xl bg-slate-900 text-white px-4 py-3 text-[11px] font-black flex items-center gap-2 shadow-xl">
            <Check className="w-4 h-4 text-green-400" />
            {profileToast}
          </div>
        )}

        <div className="relative z-10 mt-4">
          {editing ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  value={draft.handle}
                  onChange={(event) => setDraft({ ...draft, handle: event.target.value })}
                  placeholder="用户名"
                  className="w-full bg-white rounded-2xl border border-slate-100 px-4 py-3 text-[12px] font-bold text-slate-600 outline-none"
                />
                <input
                  value={draft.team}
                  onChange={(event) => setDraft({ ...draft, team: event.target.value })}
                  placeholder="车队 / 组织"
                  className="w-full bg-white rounded-2xl border border-slate-100 px-4 py-3 text-[12px] font-bold text-slate-600 outline-none"
                />
              </div>
              <input
                value={draft.bestLap}
                onChange={(event) => setDraft({ ...draft, bestLap: event.target.value })}
                placeholder="最好成绩"
                className="w-full bg-white rounded-2xl border border-slate-100 px-4 py-3 text-[12px] font-bold text-slate-600 outline-none"
              />
              <input
                value={draft.avatar}
                onChange={(event) => setDraft({ ...draft, avatar: event.target.value })}
                placeholder="头像图片链接"
                className="w-full bg-white rounded-2xl border border-slate-100 px-4 py-3 text-[12px] font-bold text-slate-600 outline-none"
              />
              <textarea
                value={draft.bio}
                onChange={(event) => setDraft({ ...draft, bio: event.target.value })}
                placeholder="个人简介"
                className="w-full min-h-20 bg-white rounded-2xl border border-slate-100 px-4 py-3 text-[12px] font-bold text-slate-600 outline-none resize-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={cancelEditing}
                  className="h-11 rounded-2xl bg-white border border-slate-100 text-[11px] font-black text-slate-500 flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  <X className="w-4 h-4" />
                  取消
                </button>
                <button
                  onClick={saveProfile}
                  className="h-11 rounded-2xl bg-racing-red text-white text-[11px] font-black flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  <Save className="w-4 h-4" />
                  保存
                </button>
              </div>
            </div>
          ) : (
            <p className="text-[12px] font-bold text-slate-500 leading-relaxed">{userProfile.bio}</p>
          )}
        </div>
      </div>

      <section className="glass-morphism rounded-[1.75rem] p-4 border border-white/80 shadow-premium">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-racing-blue/5 border border-racing-blue/10 flex items-center justify-center">
              <Languages className="w-4 h-4 text-racing-blue" />
            </div>
            <div className="min-w-0">
              <h3 className="text-[13px] font-display font-black italic text-slate-900">{ui(language, '系统设置', 'System Settings')}</h3>
              <p className="mt-1 text-[10px] font-bold text-slate-400">{ui(language, '切换后新闻、首页、赛事和主导航会跟随语言显示', 'News, home, races, and main navigation follow this language')}</p>
            </div>
          </div>
          <div className="flex rounded-2xl bg-slate-100 p-1 border border-slate-200">
            <button
              type="button"
              onClick={() => setLanguage('zh')}
              className={`px-3 py-2 rounded-xl text-[10px] font-black transition-all ${language === 'zh' ? 'bg-white text-racing-red shadow-sm' : 'text-slate-500'}`}
            >
              中文
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-3 py-2 rounded-xl text-[10px] font-black transition-all ${language === 'en' ? 'bg-white text-racing-red shadow-sm' : 'text-slate-500'}`}
            >
              EN
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-3 gap-3">
        <ProfileStat icon={Trophy} label="车队" value={draft.team} />
        <ProfileStat icon={Gauge} label="最好成绩" value={draft.bestLap} />
        <ProfileStat icon={Shield} label="收藏" value={`${savedItems.length} 项`} />
      </div>

      <section className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => openRoute({ view: 'community', kind: 'feedback' })}
          className="glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium text-left active:scale-[0.98] transition-all"
        >
          <div className="w-10 h-10 rounded-2xl bg-racing-red/5 border border-racing-red/10 flex items-center justify-center">
            <MessageSquare className="w-4 h-4 text-racing-red" />
          </div>
          <h3 className="mt-3 text-[13px] font-display font-black italic text-slate-900">我的反馈</h3>
          <p className="mt-1 text-[9px] font-bold text-slate-400 leading-relaxed">查看建议、投票、官方状态和版本更新</p>
        </button>
        <button
          type="button"
          onClick={() => openRoute({ view: 'community', kind: 'feedback', id: 'compose' })}
          className="glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium text-left active:scale-[0.98] transition-all"
        >
          <div className="w-10 h-10 rounded-2xl bg-racing-blue/5 border border-racing-blue/10 flex items-center justify-center">
            <Lightbulb className="w-4 h-4 text-racing-blue" />
          </div>
          <h3 className="mt-3 text-[13px] font-display font-black italic text-slate-900">提个想法</h3>
          <p className="mt-1 text-[9px] font-bold text-slate-400 leading-relaxed">功能建议、内容纠错、问题反馈都从这里提交</p>
        </button>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">收藏内容 Saved</h3>
          <span className="text-[10px] font-bold text-slate-400">新闻、赛事、设备、帖子统一管理</span>
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
          {[
            { id: 'all', label: '全部' },
            { id: 'news', label: '新闻' },
            { id: 'race', label: '赛事' },
            { id: 'gear', label: '模拟' },
            { id: 'post', label: '社区' },
          ].map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSavedFilter(item.id as 'all' | SavedItem['type'])}
              className={`px-4 py-2 rounded-full text-[10px] font-black whitespace-nowrap border ${savedFilter === item.id ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-500 border-slate-100'}`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="space-y-3">
          {filteredSavedItems.length > 0 ? filteredSavedItems.map((item) => (
            <motion.div key={item.id} layout className="glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-racing-red/5 border border-racing-red/10 flex items-center justify-center flex-none">
                <Bookmark className="w-4 h-4 text-racing-red" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-[12px] font-black text-slate-900 truncate">{item.title}</h4>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">{item.type} · {item.meta}</p>
              </div>
              <button
                onClick={() => openSavedItem(item)}
                className="w-9 h-9 rounded-2xl bg-slate-900 flex items-center justify-center text-white active:scale-95"
                aria-label="打开收藏"
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => removeSavedItem(item.id)}
                className="w-9 h-9 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-300 active:scale-95"
                aria-label="移除收藏"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )) : (
            <div className="glass-morphism rounded-[1.5rem] p-5 border border-dashed border-slate-200 text-center">
              <Bookmark className="w-6 h-6 text-slate-300 mx-auto" />
              <p className="text-[11px] font-bold text-slate-400 mt-3">还没有收藏内容</p>
            </div>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">个人车库 Rig</h3>
          <span className="text-[10px] font-bold text-slate-400">展示你的模拟器配置</span>
        </div>
        <div className="space-y-3">
          {draft.rig.map((item, index) => (
            <motion.div key={`${item}-${index}`} layout className="glass-morphism rounded-[1.5rem] p-4 border border-white/80 shadow-premium flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-racing-blue/5 border border-racing-blue/10 flex items-center justify-center">
                  <Wrench className="w-4 h-4 text-racing-blue" />
                </div>
                <span className="text-[12px] font-black text-slate-900 truncate">{item}</span>
              </div>
              {editing ? (
                <button onClick={() => removeGear(index)} className="w-8 h-8 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-300 active:scale-95" aria-label="移除设备">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              ) : (
                <Check className="w-4 h-4 text-green-500" />
              )}
            </motion.div>
          ))}
          {editing && (
            <div className="glass-morphism rounded-[1.5rem] p-3 border border-white/80 shadow-premium flex items-center gap-2">
              <input
                value={newGear}
                onChange={(event) => setNewGear(event.target.value)}
                placeholder="添加设备，例如 Simagic Alpha Mini"
                className="flex-1 bg-transparent px-2 text-[12px] font-bold text-slate-700 outline-none placeholder:text-slate-300"
              />
              <button onClick={addGear} className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center active:scale-95">
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">常玩游戏 Games</h3>
          <span className="text-[10px] font-bold text-slate-400">模拟器主页会同步展示</span>
        </div>
        <div className="glass-morphism rounded-[1.75rem] p-4 border border-white/80 shadow-premium">
          <div className="flex flex-wrap gap-2">
            {draft.favoriteGames.map(game => (
              <span key={game} className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-white border border-slate-100 text-[10px] font-black text-slate-600">
                {game}
                {editing && (
                  <button onClick={() => removeGame(game)} className="text-slate-300 active:text-racing-red" aria-label="移除游戏">
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </span>
            ))}
          </div>
          {editing && (
            <div className="mt-4 rounded-[1.5rem] bg-white border border-slate-100 p-3 flex items-center gap-2">
              <input
                value={newGame}
                onChange={(event) => setNewGame(event.target.value)}
                placeholder="添加常玩游戏，例如 Le Mans Ultimate"
                className="flex-1 bg-transparent px-2 text-[12px] font-bold text-slate-700 outline-none placeholder:text-slate-300"
              />
              <button onClick={addGame} className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center active:scale-95">
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4">
        <InfoPanel icon={Gamepad2} title="最近动态" items={[`收藏 ${savedItems.length} 项`, `设备 ${draft.rig.length} 件`, `常玩 ${draft.favoriteGames.length} 款`]} />
        <InfoPanel icon={User} title="身份资料" items={[draft.handle, draft.level, draft.team]} />
      </section>
    </div>
  );
}

function ProfileStat({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="glass-morphism rounded-2xl p-3 border border-white/80 shadow-premium min-h-24">
      <Icon className="w-4 h-4 text-racing-red" />
      <p className="mt-3 text-[8px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
      <p className="mt-1 text-[10px] font-black text-slate-900 line-clamp-2">{value}</p>
    </div>
  );
}

function InfoPanel({ icon: Icon, title, items }: { icon: React.ElementType; title: string; items: string[] }) {
  return (
    <div className="glass-morphism rounded-[1.75rem] p-4 border border-white/80 shadow-premium">
      <Icon className="w-5 h-5 text-racing-blue" />
      <h4 className="mt-4 text-[13px] font-black text-slate-900">{title}</h4>
      <div className="mt-3 flex flex-wrap gap-2">
        {items.map(item => (
          <span key={item} className="px-2.5 py-1 rounded-full bg-white border border-slate-100 text-[9px] font-bold text-slate-500">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
