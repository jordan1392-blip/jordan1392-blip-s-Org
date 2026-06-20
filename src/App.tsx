import React, { useState, useEffect } from 'react';
import { 
  getLoggedUser, 
  setLoggedUid, 
  getAllUsers, 
  saveUser, 
  getSavedTheme, 
  seedLocalStorage,
  User 
} from './db';
import { AlertCircle, LogIn, Lock, Mail, User as UserIcon, HelpCircle } from 'lucide-react';

// Components List
import Preloader from './components/Preloader';
import Sidebar from './components/Sidebar';
import DailyFeed from './components/DailyFeed';
import Marketplace from './components/Marketplace';
import Search from './components/Search';
import ChatRoom from './components/ChatRoom';
import Profile from './components/Profile';
import Settings from './components/Settings';
import About from './components/About';

export default function App() {
  const [showPreloader, setShowPreloader] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('feed');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Multi-tab deep links/references
  const [targetProfileUid, setTargetProfileUid] = useState<string | null>(null);
  const [chatPartnerUid, setChatPartnerUid] = useState<string | null>(null);

  // Auth Panel States
  const [isLoginPanel, setIsLoginPanel] = useState(true);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    // Sync seed and initial session states
    seedLocalStorage();
    const activeSession = getLoggedUser();
    setCurrentUser(activeSession);
    
    // Load visual theme
    const activeTheme = getSavedTheme();
    setTheme(activeTheme);
    document.documentElement.setAttribute('data-theme', activeTheme);
  }, []);

  const handleLogout = () => {
    setLoggedUid('');
    setCurrentUser(null);
    setTargetProfileUid(null);
    setChatPartnerUid(null);
    setActiveTab('feed');
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    const email = authEmail.trim().toLowerCase();
    const pass = authPassword;

    if (!email || !pass) {
      setAuthError("Email and Password fields are required");
      return;
    }

    if (pass.length < 6) {
      setAuthError("Password must be minimum 6 characters");
      return;
    }

    const allUsersMap = getAllUsers();

    if (isLoginPanel) {
      // Handle Login
      const match = Object.values(allUsersMap).find(
        u => u.email.toLowerCase() === email && (u as any).password === pass
      );

      if (match) {
        setLoggedUid(match.uid);
        setCurrentUser(match);
        setAuthEmail('');
        setAuthPassword('');
      } else {
        // If not found in custom passwords, check the seeded ones
        const defaultPasswords: Record<string, string> = {
          "ayesha@skillswape.local": "password",
          "bilal@skillswape.local": "password",
          "sara@skillswape.local": "password",
          "hassan@skillswape.local": "password"
        };

        if (defaultPasswords[email] && defaultPasswords[email] === pass) {
          const seededUid = email.split('@')[0];
          setLoggedUid(`demo_${seededUid}`);
          setCurrentUser(allUsersMap[`demo_${seededUid}`]);
          setAuthEmail('');
          setAuthPassword('');
        } else {
          setAuthError("Invalid credentials. Try testing with default seeded accounts or register a brand new handle.");
        }
      }
    } else {
      // Handle Register Sign up
      if (!authName.trim()) {
        setAuthError("Please specify a display nickname");
        return;
      }

      const dupCheck = Object.values(allUsersMap).some(u => u.email.toLowerCase() === email);
      if (dupCheck) {
        setAuthError("Email is already registered. Please proceed to Login.");
        return;
      }

      const newUid = "user_" + Date.now();
      const newUser: User = {
        uid: newUid,
        name: authName.trim(),
        email: email,
        bio: "Skilled enthusiast ready to exchange knowledge!",
        skills: [],
        role: "SkillSwape Enthusiast",
        location: "Pakistan",
        createdAt: new Date().toISOString()
      };

      // Set custom password field on db object directly
      (newUser as any).password = pass;

      saveUser(newUser);
      setLoggedUid(newUid);
      setCurrentUser(newUser);
      
      setAuthEmail('');
      setAuthPassword('');
      setAuthName('');
    }
  };

  // Nav helpers for inter-component transfers
  const handleSelectUser = (uid: string) => {
    setTargetProfileUid(uid);
    setActiveTab('profile');
  };

  const handleNavigateToChat = (partnerUid: string) => {
    setChatPartnerUid(partnerUid);
    setActiveTab('chat');
  };

  const handleBackToMyProfile = () => {
    setTargetProfileUid(null);
  };

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Intro visual preloader overlay (can skip) */}
      {showPreloader && (
        <Preloader onComplete={() => setShowPreloader(false)} />
      )}

      {!currentUser ? (
        /* Sign Up and Log In flow layout */
        <div className="flex-1 flex items-center justify-center p-4 md:p-8">
          <div className="card w-full max-w-[960px] overflow-hidden grid grid-cols-1 md:grid-cols-2 border border-slate-200 dark:border-slate-800">
            
            {/* Visual Panel */}
            <div className="hidden md:flex flex-col justify-between p-12 bg-gradient-to-br from-teal-50 via-cyan-50 to-indigo-50 dark:from-slate-950 dark:to-slate-900 text-left relative overflow-hidden select-none">
              <div className="absolute top-[-30px] right-[-30px] w-64 h-64 rounded-full bg-emerald-500/10 blur-[45px]" />
              <div className="absolute bottom-[-30px] left-[-30px] w-64 h-64 rounded-full bg-cyan-400/10 blur-[45px]" />
              
              <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-2.5 font-black text-2xl text-slate-950 dark:text-white mb-8">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white bg-gradient-to-r from-emerald-500 to-cyan-500">S</div>
                  <span>SkillSwape <span className="text-cyan-500">AI</span></span>
                </div>

                <span className="eyebrow select-none">Join the Swapper Community</span>
                <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-2 leading-none">
                  Swap talent, <span className="gradient-text">scale career</span>.
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
                  Post dynamic offers, search matching developers, engage in robust chats, and consult our smart career mentor on the fly.
                </p>
              </div>

              <div className="relative z-10 pt-4 border-t border-slate-220 dark:border-slate-800/80 text-[11px] text-slate-400 font-extrabold flex items-center gap-2">
                <HelpCircle size={14} className="text-cyan-500" />
                <span>Default Test credentials: <strong>ayesha@skillswape.local</strong> (pass: <strong>password</strong>)</span>
              </div>
            </div>

            {/* Input Form Panel */}
            <div className="p-8 md:p-12 flex flex-col justify-center bg-white dark:bg-slate-950/20 text-left">
              <div className="space-y-6">
                <div>
                  <span className="eyebrow shrink-0 mb-3">{isLoginPanel ? 'Welcome Back' : 'Create Credentials'}</span>
                  <h2 className="text-2xl font-black tracking-tight text-slate-950 dark:text-white">
                    {isLoginPanel ? 'Sign In to Workspace' : 'Register Swap Account'}
                  </h2>
                </div>

                {authError && (
                  <div className="flex gap-2 items-start p-3 bg-red-500/10 border border-red-500/10 rounded-xl text-xs font-semibold text-rose-500">
                    <AlertCircle className="flex-shrink-0 mt-0.5" size={14} />
                    <span>{authError}</span>
                  </div>
                )}

                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  {!isLoginPanel && (
                    <div>
                      <label className="block text-slate-600 dark:text-slate-400 text-xs font-bold mb-1">Your Full Name</label>
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="e.g. Ayesha Khan"
                          value={authName}
                          onChange={(e) => setAuthName(e.target.value)}
                          className="custom-input pl-10 py-2.5 text-xs rounded-xl"
                        />
                        <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 text-xs font-bold mb-1">Email Address</label>
                    <div className="relative">
                      <input
                        type="email"
                        placeholder="you@email.com"
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        className="custom-input pl-10 py-2.5 text-xs rounded-xl"
                      />
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 text-xs font-bold mb-1">Secure Password</label>
                    <div className="relative">
                      <input
                        type="password"
                        placeholder="Minimum 6 characters"
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        className="custom-input pl-10 py-2.5 text-xs rounded-xl"
                      />
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 mt-2 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-extrabold text-xs rounded-xl shadow-md transition pointer-events-auto flex items-center justify-center gap-1.5"
                  >
                    <LogIn size={14} />
                    <span>{isLoginPanel ? 'Login Session' : 'Get Started'}</span>
                  </button>
                </form>

                {/* Switch Login/Signup panel */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-center text-xs font-semibold text-slate-400">
                  <p>
                    {isLoginPanel ? "Don't have an account?" : "Already registered?"}{' '}
                    <button
                      onClick={() => {
                        setIsLoginPanel(!isLoginPanel);
                        setAuthError('');
                      }}
                      className="text-cyan-500 hover:underline font-black cursor-pointer bg-transparent border-0"
                    >
                      {isLoginPanel ? 'Register Now' : 'Sign In'}
                    </button>
                  </p>
                </div>

              </div>
            </div>

          </div>
        </div>
      ) : (
        /* Full main app sidebar layout wrapper */
        <div className="flex-1 flex flex-col md:flex-row relative">
          
          {/* Main Navigation Sidebar on the left */}
          <Sidebar 
            activeTab={activeTab} 
            setActiveTab={(id) => {
              // Reset multi-tab transfers when switching tabs
              if (id !== 'profile') setTargetProfileUid(null);
              if (id !== 'chat') setChatPartnerUid(null);
              setActiveTab(id);
            }} 
            onLogout={handleLogout} 
          />

          {/* Main Central View Grid scrolling window */}
          <main className="flex-1 p-6 md:p-10 max-h-screen overflow-y-auto">
            
            {/* Conditional view render panel based on active sidebar tab */}
            {activeTab === 'feed' && (
              <DailyFeed 
                onSelectUser={handleSelectUser} 
                onNavigateToChat={handleNavigateToChat} 
              />
            )}

            {activeTab === 'dashboard' && (
              <Profile 
                initialTargetUid={currentUser?.uid} 
                onSelectUser={handleSelectUser} 
                onNavigateToChat={handleNavigateToChat} 
              />
            )}

            {activeTab === 'marketplace' && (
              <Marketplace 
                onSelectUser={handleSelectUser} 
                onNavigateToChat={handleNavigateToChat} 
              />
            )}

            {activeTab === 'search' && (
              <Search 
                onSelectUser={handleSelectUser} 
                onNavigateToChat={handleNavigateToChat} 
              />
            )}

            {activeTab === 'chat' && (
              <ChatRoom 
                initialTargetUid={chatPartnerUid} 
              />
            )}

            {activeTab === 'profile' && (
              <Profile 
                initialTargetUid={targetProfileUid} 
                onSelectUser={handleSelectUser} 
                onNavigateToChat={handleNavigateToChat} 
              />
            )}

            {activeTab === 'settings' && (
              <Settings 
                theme={theme} 
                setTheme={setTheme} 
                onLogout={handleLogout} 
              />
            )}

            {/* General optional info tab */}
            {activeTab === 'about' && (
              <About />
            )}

          </main>
        </div>
      )}
    </div>
  );
}
