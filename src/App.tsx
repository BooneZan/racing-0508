import React from 'react';
import { AppProvider, useApp } from './AppContext';
import Shell from './components/Shell';
import HomeView from './components/views/HomeView';
import RacesView from './components/views/RacesView';
import FocusView from './components/views/FocusView';
import CommunityView from './components/views/CommunityView';
import GearView from './components/views/GearView';
import ProfileView from './components/views/ProfileView';

const AdminApp = React.lazy(() => import('./admin/AdminApp'));

function AppContent() {
  const { activeView } = useApp();

  const renderView = () => {
    switch (activeView) {
      case 'home': return <HomeView />;
      case 'races': return <RacesView />;
      case 'focus': return <FocusView />;
      case 'community': return <CommunityView />;
      case 'gear': return <GearView />;
      case 'profile': return <ProfileView />;
      default: return <HomeView />;
    }
  };

  return (
    <Shell>
      {renderView()}
    </Shell>
  );
}

export default function App() {
  if (window.location.pathname.startsWith('/admin')) {
    return (
      <React.Suspense fallback={<div className="min-h-screen bg-slate-950 p-8 text-white">管理后台加载中...</div>}>
        <AdminApp />
      </React.Suspense>
    );
  }

  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
