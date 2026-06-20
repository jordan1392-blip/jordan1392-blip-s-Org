import { Sun, Moon, LogOut, Info } from 'lucide-react';
import { getSavedTheme, saveTheme } from '../db';

interface SettingsProps {
  theme: 'light' | 'dark';
  setTheme: (t: 'light' | 'dark') => void;
  onLogout: () => void;
}

export default function Settings({ theme, setTheme, onLogout }: SettingsProps) {
  
  const handleThemeChange = (newTheme: 'light' | 'dark') => {
    setTheme(newTheme);
    saveTheme(newTheme);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div>
        <span className="eyebrow">User Control Center</span>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2">Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Configure visual appearance or easily terminate your current credentials workspace session.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Theme Panel */}
        <div className="card p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Website Theme</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              Switch between Light Mode (Classic clean blue/white) and Dark Mode (Cyberpunk dark cosmos). Changes apply globally across feeds, charts, list profiles and chats.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => handleThemeChange('light')}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 cursor-pointer transition ${
                theme === 'light'
                  ? 'border-cyan-500 bg-cyan-500/5 text-cyan-500'
                  : 'border-slate-200 dark:border-slate-800 bg-transparent text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-850'
              }`}
            >
              <Sun size={24} />
              <span className="text-sm font-bold">Light Theme</span>
            </button>

            <button
              onClick={() => handleThemeChange('dark')}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 cursor-pointer transition ${
                theme === 'dark'
                  ? 'border-cyan-500 bg-cyan-500/5 text-cyan-600 dark:text-cyan-400'
                  : 'border-slate-200 dark:border-slate-800 bg-transparent text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850'
              }`}
            >
              <Moon size={24} />
              <span className="text-sm font-bold">Dark Theme</span>
            </button>
          </div>
        </div>

        {/* Account and info panel */}
        <div className="card p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Account Workspace</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              All your active posts, shared highlights, chat history arrays, and specific matching metadata are safely stored locally.
            </p>

            <div className="flex gap-3 items-start p-3 rounded-xl bg-blue-500/5 dark:bg-blue-500/10 border border-blue-500/10 text-slate-600 dark:text-slate-350 select-none text-xs">
              <Info className="flex-shrink-0 text-cyan-500 mt-0.5 animate-pulse" size={16} />
              <p className="leading-snug">
                <strong>Local Persistence Active</strong>: Your actions persist locally in your browser cache. Clearing cookies, swapping tabs, or cache flushes might reset progress.
              </p>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="btn danger mt-6 flex justify-center items-center gap-2"
          >
            <LogOut size={16} />
            <span>Logout session</span>
          </button>
        </div>
      </div>
    </div>
  );
}
