import { useState, useEffect } from 'react';
import { Newspaper, LayoutDashboard, ShoppingBag, Search, MessageSquare, User, Settings, LogOut, Menu, X } from 'lucide-react';
import { getLoggedUser, User as DBUser, getAllUsers } from '../db';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, onLogout }: SidebarProps) {
  const [currentUser, setCurrentUser] = useState<DBUser | null>(getLoggedUser());
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Monitor user changes or set on mount
    const fetchUser = () => {
      setCurrentUser(getLoggedUser());
    };
    
    fetchUser();
    // Watch for custom storage operations
    window.addEventListener('storage', fetchUser);
    return () => window.removeEventListener('storage', fetchUser);
  }, [activeTab]);

  const menuItems = [
    { id: 'feed', text: 'Daily Feed', icon: Newspaper },
    { id: 'dashboard', text: 'Dashboard', icon: LayoutDashboard },
    { id: 'marketplace', text: 'Marketplace', icon: ShoppingBag },
    { id: 'search', text: 'Search Users', icon: Search },
    { id: 'chat', text: 'Chat Message', icon: MessageSquare },
    { id: 'profile', text: 'Profile Info', icon: User },
    { id: 'settings', text: 'Settings', icon: Settings }
  ];

  const handleNavClick = (id: string) => {
    setActiveTab(id);
    setIsOpen(false);
  };

  const getUserInitials = () => {
    if (!currentUser) return 'U';
    return (currentUser.name || 'User').trim().substring(0, 1).toUpperCase();
  };

  return (
    <>
      {/* Mobile Top Navbar to toggle mobile panel */}
      <div className="md:hidden sticky top-0 left-0 right-0 z-45 flex items-center justify-between p-4 bg-white/90 dark:bg-slate-950/90 border-b border-slate-200 dark:border-slate-800 backdrop-blur-md shadow-sm">
        <div className="flex items-center gap-2 font-black text-lg text-slate-900 dark:text-white select-none">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white bg-gradient-to-r from-emerald-500 to-cyan-500 text-sm">S</div>
          <span>SkillSwape <span className="text-cyan-500">AI</span></span>
        </div>

        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 pointer-events-auto"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Main Sidebar (Desktop fixed panel or mobile sliding navigation) */}
      <div className={`
        fixed md:sticky top-0 bottom-0 left-0 z-50 
        w-[280px] p-5 h-screen overflow-y-auto flex flex-col justify-between
        bg-white dark:bg-[#07111f] border-r border-slate-200 dark:border-slate-800/80
        transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="space-y-6">
          {/* Logo brand line */}
          <div className="flex items-center gap-2.5 font-black text-2xl text-slate-900 dark:text-white select-none">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white bg-gradient-to-br from-emerald-500 via-cyan-500 to-blue-500 shadow-md shadow-cyan-500/15">S</div>
            <span>SkillSwape <span className="text-cyan-500 font-extrabold h-4">AI</span></span>
          </div>

          {/* Mini compact profile */}
          <div className="flex items-center gap-3 p-3 rounded-2xl border border-slate-200 dark:border-slate-800/70 bg-slate-50 dark:bg-slate-900/40">
            <div className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center bg-gradient-to-tr from-emerald-400 to-cyan-500 text-white font-extrabold text-sm flex-shrink-0 shadow-sm border border-emerald-500/10">
              {currentUser?.photoURL ? (
                <img src={currentUser.photoURL} alt={currentUser.name} className="w-full h-full object-cover" />
              ) : (
                getUserInitials()
              )}
            </div>

            <div className="min-width-0 overflow-hidden text-ellipsis">
              <span className="block font-black text-sm text-slate-900 dark:text-white truncate">
                {currentUser?.name || 'Loading...'}
              </span>
              <span className="block text-[11px] text-slate-400 dark:text-slate-500 truncate leading-none mt-0.5">
                {currentUser?.role || 'SkillSwape Member'}
              </span>
            </div>
          </div>

          {/* Core App Navigation Menu */}
          <nav className="flex flex-col gap-1.5">
            {menuItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`
                    w-full min-h-[46px] flex items-center gap-3.5 px-4 py-3 rounded-xl
                    font-extrabold text-base text-left transition cursor-pointer select-none
                    ${isActive 
                      ? 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/10' 
                      : 'bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900/60 border border-transparent'}
                  `}
                >
                  <Icon size={19} className={isActive ? 'text-cyan-500' : 'text-slate-400 dark:text-slate-500'} />
                  <span>{item.text}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Logout block */}
        <button
          onClick={() => {
            setIsOpen(false);
            onLogout();
          }}
          className="w-full min-h-[46px] flex items-center gap-3.5 px-4 py-3 rounded-xl border border-transparent bg-transparent hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-600 dark:text-rose-400 font-extrabold text-base text-left transition cursor-pointer select-none"
        >
          <LogOut size={19} className="text-rose-500" />
          <span>Exit Workspace</span>
        </button>
      </div>

      {/* Overlay behind sidebar on mobile */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 dark:bg-black/60 md:hidden backdrop-blur-xs transition-opacity"
        />
      )}
    </>
  );
}
