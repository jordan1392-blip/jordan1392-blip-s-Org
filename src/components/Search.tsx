import { useState, useEffect } from 'react';
import { Search as SearchIcon, MapPin, Briefcase, MessageSquare, User as UserIcon } from 'lucide-react';
import { getAllUsers, getLoggedUser, User } from '../db';

interface SearchProps {
  onSelectUser: (uid: string) => void;
  onNavigateToChat: (uid: string) => void;
}

export default function Search({ onSelectUser, onNavigateToChat }: SearchProps) {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState<User[]>([]);
  const me = getLoggedUser();

  useEffect(() => {
    const list = Object.values(getAllUsers()).filter(u => u.uid !== me?.uid);
    setUsers(list);
  }, [me?.uid]);

  const filteredUsers = users.filter(u => {
    const joinedInfo = `${u.name} ${u.role || ''} ${u.location || ''} ${(u.skills || []).join(' ')} ${u.email}`.toLowerCase();
    return joinedInfo.includes(query.toLowerCase());
  });

  const getAvatarContent = (u: User) => {
    if (u.photoURL) {
      return <img src={u.photoURL} alt={u.name} className="w-full h-full object-cover" />;
    }
    return (u.name || 'U').trim().substring(0, 1).toUpperCase();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <span className="eyebrow">Talent Discovery</span>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-1">Search Profiles</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Find matching talent by searching a user name, skill keyword, industry role, or location.
        </p>
      </div>

      {/* Input query bar */}
      <div className="relative">
        <input
          type="text"
          placeholder="Search name, figma, html, React, Karachi, London, Bilal..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="custom-input pl-12 h-14 font-medium"
        />
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
      </div>

      {/* Matching profiles grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filteredUsers.length > 0 ? (
          filteredUsers.map(u => (
            <div key={u.uid} className="card p-6 flex flex-col justify-between">
              <div>
                <div className="flex gap-4 items-start mb-4">
                  {/* Avatar */}
                  <div className="w-16 h-16 rounded-full overflow-hidden flex items-center justify-center bg-gradient-to-br from-emerald-400 to-cyan-500 border-2 border-emerald-500/20 text-white font-black text-2xl shadow-md">
                    {getAvatarContent(u)}
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">{u.name}</h3>
                    {u.role ? (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                        <Briefcase size={12} className="text-cyan-500" />
                        <span>{u.role}</span>
                      </p>
                    ) : (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">SkillSwape Member</p>
                    )}
                    {u.location && (
                      <p className="text-[11px] text-slate-400 dark:text-slate-550 flex items-center gap-1 mt-0.5">
                        <MapPin size={11} className="text-emerald-500" />
                        <span>{u.location}</span>
                      </p>
                    )}
                  </div>
                </div>

                {u.bio && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed mb-4">
                    {u.bio}
                  </p>
                )}

                {/* Skills tags */}
                {u.skills && u.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-6">
                    {u.skills.slice(0, 5).map((skill, sIdx) => (
                      <span key={sIdx} className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/50 dark:border-slate-700/50">
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Action buttons */}
              <div className="grid grid-cols-2 gap-2 mt-auto">
                <button
                  onClick={() => onSelectUser(u.uid)}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <UserIcon size={14} />
                  <span>Profile</span>
                </button>

                <button
                  onClick={() => onNavigateToChat(u.uid)}
                  className="px-3 py-2 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:opacity-90 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-emerald-500/10"
                >
                  <MessageSquare size={14} />
                  <span>Chat</span>
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="card p-8 md:col-span-3 text-center text-slate-500 dark:text-slate-400 space-y-2">
            <p className="font-bold text-lg">No matches found</p>
            <p className="text-xs max-w-sm mx-auto">Try refining your search keyword by typing plain tags like "SEO", "marketing", "developer", "Karachi".</p>
          </div>
        )}
      </div>
    </div>
  );
}
