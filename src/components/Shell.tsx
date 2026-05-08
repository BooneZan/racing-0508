import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Home, Trophy, Users, Shield, Bell, CheckCheck, MessageCircle, Radio, Search, X, Zap } from 'lucide-react';
import { useApp } from '../AppContext';
import EntityMark from './EntityMark';
import GlobalSearchPanel from './GlobalSearchPanel';
import { ui } from '../i18n';

export default function Shell({ children }: { children: React.ReactNode }) {
  const {
    activeView,
    setActiveView,
    mainFocus,
    userProfile,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    openRoute,
    language
  } = useApp();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const tabs = [
    { id: 'home', icon: Home, label: ui(language, '首页', 'Home') },
    { id: 'races', icon: Trophy, label: ui(language, '赛事', 'Races') },
    { id: 'focus', icon: null, label: ui(language, '主关注', 'Focus') },
    { id: 'gear', icon: Shield, label: ui(language, '模拟', 'Sim') },
    { id: 'community', icon: Users, label: ui(language, '社区', 'Community') },
  ] as const;

  const openNotification = (notificationId: string, type: string) => {
    markNotificationRead(notificationId);
    if (type === 'race') {
      openRoute({ view: 'races', kind: 'race', id: 'f1-italy', tab: 'live' });
    }
    if (type === 'community') openRoute({ view: 'community', kind: 'post', id: 'post-r12-r16' });
    if (type === 'focus') setActiveView('focus');
    if (type === 'system') setActiveView('gear');
    setNotificationsOpen(false);
  };

  const notificationIcon = (type: string) => {
    if (type === 'race') return Radio;
    if (type === 'community') return MessageCircle;
    if (type === 'focus') return Trophy;
    return Zap;
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] overflow-x-hidden selection:bg-racing-red/10">
      <header className="sticky top-0 z-50 bg-[#F8FAFC]/92 backdrop-blur-xl border-b border-slate-200/60">
        <div className="w-full max-w-md mx-auto h-14 px-4 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <h1 className="text-[17px] leading-none font-display font-black italic text-racing-red flex items-center gap-0.5">
              INTAKE <span className="text-slate-900 not-italic">RACING</span>
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSearchOpen(true);
                setNotificationsOpen(false);
              }}
              className="relative w-9 h-9 rounded-full bg-white border border-slate-200/80 shadow-sm flex items-center justify-center transition-colors active:bg-slate-100"
              aria-label={ui(language, '全局搜索', 'Search')}
            >
              <Search className="w-4 h-4 text-slate-500" />
            </button>
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen(open => !open);
                setSearchOpen(false);
              }}
              className={`relative w-9 h-9 rounded-full bg-white border shadow-sm flex items-center justify-center transition-colors active:bg-slate-100 ${notificationsOpen ? 'border-racing-red/40 text-racing-red' : 'border-slate-200/80'}`}
              aria-label={ui(language, '消息通知', 'Notifications')}
            >
              <Bell className="w-4 h-4 text-slate-500" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-racing-red text-white text-[9px] leading-4 font-black text-center shadow-sm">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveView('profile')}
              className={`w-9 h-9 rounded-full overflow-hidden border transition-colors bg-white shadow-sm p-0.5 ${activeView === 'profile' ? 'border-racing-red' : 'border-slate-200/80'}`}
              aria-label={ui(language, '个人主页', 'Profile')}
            >
              <img src={userProfile.avatar} alt="" className="w-full h-full rounded-full object-cover bg-slate-100" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {searchOpen && (
          <GlobalSearchPanel open={searchOpen} onClose={() => setSearchOpen(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {notificationsOpen && (
          <>
            <motion.button
              type="button"
              aria-label={ui(language, '关闭通知', 'Close notifications')}
              className="fixed inset-0 z-[60] bg-slate-950/10 backdrop-blur-[1px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setNotificationsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              className="fixed left-0 right-0 top-16 z-[70] px-4"
            >
              <div className="w-full max-w-md mx-auto glass-morphism rounded-[2rem] border border-white/80 shadow-2xl p-4 space-y-4">
                <div className="flex items-center justify-between px-1">
                  <div>
                    <p className="text-[10px] font-black text-racing-red uppercase tracking-[0.25em]">Notifications</p>
                    <h3 className="text-lg font-display font-black italic text-slate-900 mt-1">{ui(language, '消息中心', 'Notification Center')}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="w-10 h-10 rounded-2xl bg-white border border-slate-100 shadow-sm flex items-center justify-center active:scale-95"
                      aria-label={ui(language, '全部已读', 'Mark all read')}
                    >
                      <CheckCheck className="w-4 h-4 text-slate-500" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setNotificationsOpen(false)}
                      className="w-10 h-10 rounded-2xl bg-slate-900 text-white shadow-sm flex items-center justify-center active:scale-95"
                      aria-label={ui(language, '关闭', 'Close')}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3 max-h-[60vh] overflow-y-auto no-scrollbar">
                  {notifications.map(notification => {
                    const Icon = notificationIcon(notification.type);

                    return (
                      <button
                        type="button"
                        key={notification.id}
                        onClick={() => openNotification(notification.id, notification.type)}
                        className="w-full rounded-[1.5rem] bg-white border border-slate-100 p-4 text-left shadow-sm active:scale-[0.99] transition-all"
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center border ${notification.read ? 'bg-slate-50 border-slate-100 text-slate-400' : 'bg-racing-red/5 border-racing-red/10 text-racing-red'}`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-3">
                              <h4 className="text-[12px] font-black text-slate-900 leading-snug">{notification.title}</h4>
                              {!notification.read && <span className="mt-1 w-2 h-2 rounded-full bg-racing-red flex-none" />}
                            </div>
                            <p className="mt-1 text-[11px] font-bold text-slate-500 leading-relaxed">{notification.message}</p>
                            <p className="mt-2 text-[9px] font-black text-slate-400 uppercase tracking-widest">{notification.time}</p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <main className="flex-1 pb-28 relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="w-full max-w-md mx-auto p-4"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-50 px-6 pb-10 pt-4 bg-gradient-to-t from-[#F8FAFC] via-[#F8FAFC]/95 to-transparent">
        <div className="max-w-sm mx-auto h-16 glass-morphism rounded-full flex items-center justify-around px-4 shadow-2xl border-white/80">
          {tabs.map((tab) => {
            if (tab.id === 'focus') {
              const isActive = activeView === 'focus';

              return (
                <button
                  type="button"
                  key={tab.id}
                  onClick={() => setActiveView('focus')}
                  aria-label={ui(language, '主关注', 'Focus')}
                  aria-current={isActive ? 'page' : undefined}
                  className="h-12 w-12 flex items-center justify-center transition-colors"
                >
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center border transition-colors ${isActive ? 'bg-racing-red/10 border-racing-red shadow-[0_0_0_3px_rgba(225,29,72,0.08)]' : 'bg-white/40 border-transparent'}`}>
                    <EntityMark entity={mainFocus} size="sm" flat />
                  </div>
                </button>
              );
            }

            const Icon = tab.icon;
            const isActive = activeView === tab.id;

            return (
              <button
                type="button"
                key={tab.id}
                onClick={() => setActiveView(tab.id)}
                aria-label={tab.label}
                aria-current={isActive ? 'page' : undefined}
                className="h-12 w-12 flex flex-col items-center justify-center gap-1 transition-colors"
              >
                <div className={`transition-colors duration-200 ${isActive ? 'text-racing-red' : 'text-slate-400'}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className={`text-[10px] font-bold transition-colors ${isActive ? 'text-racing-red' : 'text-slate-500'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
