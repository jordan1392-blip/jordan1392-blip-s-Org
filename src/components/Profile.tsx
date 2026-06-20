import React, { useState, useEffect } from 'react';
import { Edit2, ShieldAlert, Heart, Share2, MessageSquare, Save, Settings, User as UserIcon, Plus } from 'lucide-react';
import { 
  getLoggedUser, 
  getAllUsers, 
  getAllPosts, 
  getLikes, 
  getShares, 
  saveUser, 
  Post, 
  User, 
  SharedPost 
} from '../db';

interface ProfileProps {
  initialTargetUid?: string | null;
  onSelectUser: (uid: string) => void;
  onNavigateToChat: (uid: string) => void;
}

export default function Profile({ initialTargetUid, onSelectUser, onNavigateToChat }: ProfileProps) {
  const me = getLoggedUser();
  const targetUid = initialTargetUid || me?.uid;
  const isMe = targetUid === me?.uid;

  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [sharesList, setSharesList] = useState<SharedPost[]>([]);
  const [likesState, setLikesState] = useState<Record<string, string[]>>({});
  
  // Edit Form Fields
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editSkills, setEditSkills] = useState('');
  const [editPhoto, setEditPhoto] = useState('');

  // Total dashboard counters
  const [countAllUsers, setCountAllUsers] = useState(0);

  const loadData = () => {
    const usersMap = getAllUsers();
    const activeU = usersMap[targetUid || ''] || null;
    setUser(activeU);

    if (activeU) {
      setEditName(activeU.name || '');
      setEditRole(activeU.role || '');
      setEditLocation(activeU.location || '');
      setEditBio(activeU.bio || '');
      setEditSkills((activeU.skills || []).join(', '));
      setEditPhoto(activeU.photoURL || '');
    }

    // Collect matching posts authored by this user
    const postsList = Object.values(getAllPosts()).filter(p => p.userId === targetUid);
    setPosts(postsList);

    // Read general likes configuration
    setLikesState(getLikes());

    // Filter shared documents by this user
    const allShares = getShares();
    const userShares = allShares[targetUid || ''] || [];
    setSharesList(userShares);

    // Stats
    setCountAllUsers(Object.keys(usersMap).length);
  };

  useEffect(() => {
    loadData();
  }, [targetUid, me?.uid]);

  const handleEditSave = () => {
    if (!me?.uid) return;

    const updated: User = {
      uid: me.uid,
      name: editName.trim() || me.email.split('@')[0],
      email: me.email,
      role: editRole.trim(),
      location: editLocation.trim(),
      bio: editBio.trim(),
      skills: editSkills.split(',').map(s => s.trim()).filter(Boolean),
      photoURL: editPhoto || undefined
    };

    saveUser(updated);
    setIsEditing(false);
    // Reload components local states
    loadData();
  };

  const fileToDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
         const img = new Image();
         img.onload = () => {
           const canvas = document.createElement("canvas");
           const maxW = 500;
           const scale = Math.min(1, maxW / img.width);
           canvas.width = Math.round(img.width * scale);
           canvas.height = Math.round(img.height * scale);
           const ctx = canvas.getContext("2d");
           if (ctx) ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
           resolve(canvas.toDataURL("image/jpeg", 0.8));
         };
         img.onerror = reject;
         img.src = reader.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        const file = e.target.files[0];
        const dataUrl = await fileToDataURL(file);
        setEditPhoto(dataUrl);
      } catch (err) {
        console.error("Profile image load failed:", err);
      }
    }
  };

  const getAvatarContent = (u: User | null) => {
    if (!u) return 'U';
    if (isMe && editPhoto) {
      return <img src={editPhoto} alt="Upload custom" className="w-full h-full object-cover" />;
    }
    if (u.photoURL) {
      return <img src={u.photoURL} alt={u.name} className="w-full h-full object-cover" />;
    }
    return (u.name || 'U').trim().substring(0, 1).toUpperCase();
  };

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Intro info bar */}
      <div>
        <span className="eyebrow">User Dashboard</span>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-1">
          {isMe ? 'My Profile & Workspace' : `${user?.name || 'User'}'s Profile`}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {isMe 
            ? 'Refine your bio, coordinate posts, trace likes/shares and inspect dashboard analytics.'
            : 'Explore skilled match profiles, locate shared documents, and initiate swap chat.'}
        </p>
      </div>

      {user ? (
        <>
          {/* Main profile badge block */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
            
            {/* Visual sidebar identity */}
            <div className="card p-6 text-center flex flex-col items-center">
              <div className="w-24 h-24 rounded-full overflow-hidden flex items-center justify-center bg-gradient-to-tr from-emerald-400 to-cyan-500 border-3 border-emerald-500/20 text-white font-black text-3xl shadow-lg mb-4 select-none relative">
                {getAvatarContent(user)}
              </div>

              <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">{user.name}</h2>
              <p className="text-xs text-cyan-600 dark:text-cyan-400 font-extrabold mt-1.5 uppercase tracking-wider">{user.role || 'SkillSwape Member'}</p>
              {user.location && <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">{user.location}</p>}

              <div className="mt-6 flex flex-wrap gap-2 justify-center w-full">
                {isMe ? (
                  <>
                    <button
                      onClick={() => setIsEditing(!isEditing)}
                      className="px-4 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl transition hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer pointer-events-auto"
                    >
                      <Edit2 size={13} />
                      <span>{isEditing ? 'Close editor' : 'Edit Profile'}</span>
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => onNavigateToChat(user.uid)}
                    className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:opacity-95 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-500/10 pointer-events-auto"
                  >
                    <MessageSquare size={13} />
                    <span>Message</span>
                  </button>
                )}
              </div>
            </div>

            {/* About and detailed fields info box */}
            <div className="card p-6 md:col-span-2 space-y-4 min-h-[195px] flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-black text-slate-950 dark:text-white mb-2">About {isMe ? 'Me' : user.name}</h3>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-450 leading-relaxed whitespace-pre-wrap">
                  {user.bio || 'This user has not declared an organic bio description yet.'}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-200/50 dark:border-slate-800/50">
                <h4 className="text-xs font-black text-slate-400 dark:text-slate-500 mb-2 uppercase tracking-wider">Expertise tags</h4>
                {user.skills && user.skills.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {user.skills.map((s, idx) => (
                      <span key={idx} className="px-3 py-1 font-bold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs border border-slate-200/50 dark:border-slate-700/50 shadow-2xs">
                        {s}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No expertise tags added yet.</p>
                )}
              </div>
            </div>

          </div>

          {/* Edit Form Panel (Controlled Toggled Section) */}
          {isMe && isEditing && (
            <div className="card p-6 space-y-5 animate-fade-in border-cyan-500/20">
              <div className="flex gap-2 items-center text-slate-900 dark:text-white mb-2">
                <Edit2 className="text-cyan-500" size={18} />
                <h3 className="font-extrabold text-lg">Update Profile Settings</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-10 gap-6 items-start">
                
                {/* Photo Upload container */}
                <div className="md:col-span-3 text-center space-y-4">
                  <div className="w-20 h-20 rounded-full overflow-hidden flex items-center justify-center bg-slate-200 dark:bg-slate-800/80 mx-auto text-slate-400 font-extrabold max-w-[80px]">
                    {editPhoto ? (
                      <img src={editPhoto} alt="Upload preview" className="w-full h-full object-cover" />
                    ) : (
                      <UserIcon size={24} />
                    )}
                  </div>
                  
                  <label className="block text-xs font-black text-slate-500 p-2 border border-dashed border-slate-200 dark:border-slate-800 hover:border-cyan-500 rounded-xl bg-slate-50 dark:bg-slate-900/40 cursor-pointer">
                    <span>Choose Picture</span>
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                  </label>
                </div>

                {/* Form Fields container */}
                <div className="md:col-span-7 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-600 dark:text-slate-400 text-xs font-bold mb-1">Full Name</label>
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="custom-input py-2 text-xs"
                        placeholder="e.g. Ayesha Khan"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 dark:text-slate-400 text-xs font-bold mb-1">Industry Role</label>
                      <input
                        type="text"
                        value={editRole}
                        onChange={(e) => setEditRole(e.target.value)}
                        className="custom-input py-2 text-xs"
                        placeholder="e.g. UI/UX Expert"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 text-xs font-bold mb-1">Location Details</label>
                    <input
                      type="text"
                      value={editLocation}
                      onChange={(e) => setEditLocation(e.target.value)}
                      className="custom-input py-2 text-xs"
                      placeholder="e.g. Karachi, Pakistan"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 text-xs font-bold mb-1">Active Bio</label>
                    <textarea
                      value={editBio}
                      onChange={(e) => setEditBio(e.target.value)}
                      className="custom-input py-2 text-xs h-20"
                      placeholder="Share what skills you seek to learn and what expertise you can offer in return."
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 text-xs font-bold mb-1">Skills (Separated by commas)</label>
                    <input
                      type="text"
                      value={editSkills}
                      onChange={(e) => setEditSkills(e.target.value)}
                      className="custom-input py-2 text-xs"
                      placeholder="Figma, UI Design, Wireframing, HTML"
                    />
                  </div>

                  <div className="flex gap-2 justify-end pt-3">
                    <button
                      onClick={() => setIsEditing(false)}
                      className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer text-slate-850 dark:text-slate-150"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleEditSave}
                      className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-sm shadow-emerald-500/10 pointer-events-auto"
                    >
                      <Save size={13} />
                      <span>Save changes</span>
                    </button>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* Stats Analytics Dashboard widgets */}
          {isMe && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="card p-5 text-center shadow-xs">
                <span className="block text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                  {user.name.split(' ')[0]}
                </span>
                <span className="block text-xs text-slate-400 mt-1">Logged User</span>
              </div>

              <div className="card p-5 text-center shadow-xs">
                <span className="block text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                  {posts.length}
                </span>
                <span className="block text-xs text-slate-400 mt-1">Author Posts</span>
              </div>

              <div className="card p-5 text-center shadow-xs">
                <span className="block text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                  {sharesList.length}
                </span>
                <span className="block text-xs text-slate-400 mt-1">Shared Posts</span>
              </div>

              <div className="card p-5 text-center shadow-xs">
                <span className="block text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                  {countAllUsers}
                </span>
                <span className="block text-xs text-slate-400 mt-1">Total Members</span>
              </div>
            </div>
          )}

          {/* User Authored Posts Feed */}
          <div className="space-y-4">
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-xl font-black tracking-tight text-slate-950 dark:text-white mb-1">
                {isMe ? 'My Published Posts' : `${user.name}'s Offers`}
              </h3>
              <p className="text-xs text-slate-400">Posts contributed to Daily Feed & marketplace list.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in animate-duration-300">
              {posts.length > 0 ? (
                posts.map(p => (
                  <div key={p.id} className="card p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-3">
                        <span className="tag scale-90 -translate-x-1">{p.category}</span>
                        <span className="text-[10px] text-slate-400">{new Date(p.createdAt).toLocaleDateString()}</span>
                      </div>

                      <h4 className="text-base font-extrabold text-slate-900 dark:text-white mb-2 leading-snug">{p.title}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 mb-4 leading-relaxed">{p.description}</p>
                    </div>

                    {p.imageURL && (
                      <div className="w-full h-28 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-900 shadow-inner mb-4">
                        <img src={p.imageURL} alt={p.title} className="w-full h-full object-cover select-none pointer-events-none" />
                      </div>
                    )}

                    <div className="flex gap-1 justify-end mt-auto text-[10px] font-bold text-slate-400">
                      <span>Likes: {likesState[p.id]?.length || 0}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-1 md:col-span-3 text-center border-2 border-dashed border-slate-200/60 dark:border-slate-800/65 p-8 rounded-2xl text-slate-500">
                  <p className="text-sm font-bold">No contributions found</p>
                  <p className="text-xs max-w-xs mx-auto mt-1">Posts created in Feed or Marketplace will automatically appear right here.</p>
                </div>
              )}
            </div>
          </div>

          {/* User Shared Posts Frame */}
          <div className="space-y-4">
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-xl font-black tracking-tight text-slate-950 dark:text-white mb-1">
                {isMe ? 'Shared on My Profile' : `${user.name}'s Recommended Shares`}
              </h3>
              <p className="text-xs text-slate-400">Posts from other community users that were shared onto this timeline.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in animate-duration-300">
              {sharesList.length > 0 ? (
                (() => {
                  const allSavedPosts = getAllPosts();
                  return sharesList.map(s => {
                    const linkedPost = allSavedPosts[s.postId];
                    if (!linkedPost) return null;
                    return (
                      <div key={s.postId} className="card p-5 flex flex-col justify-between border-dashed">
                        <div>
                          <div className="flex justify-between items-start mb-3 bg-slate-50 dark:bg-slate-900/60 p-2 rounded-xl border border-slate-100 dark:border-slate-800 mb-4 text-[10px] text-slate-400">
                            <span>Shared on {new Date(s.sharedAt).toLocaleDateString()}</span>
                            <span>By {s.sharedByName}</span>
                          </div>

                          <div className="flex justify-between items-start mb-2">
                            <span className="tag scale-90 -translate-x-1">{linkedPost.category}</span>
                            <span className="text-[10px] text-slate-400 font-extrabold">{linkedPost.userName}</span>
                          </div>

                          <h4 className="text-base font-extrabold text-slate-900 dark:text-white mb-2 leading-snug">{linkedPost.title}</h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 mb-4 leading-relaxed">{linkedPost.description}</p>
                        </div>

                        {linkedPost.imageURL && (
                          <div className="w-full h-28 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-900 shadow-inner mb-4">
                            <img src={linkedPost.imageURL} alt={linkedPost.title} className="w-full h-full object-cover select-none pointer-events-none" />
                          </div>
                        )}

                        <div className="flex gap-2 justify-between items-center mt-auto">
                          <button
                            onClick={() => onSelectUser(linkedPost.userId)}
                            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-[10px] font-black text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer"
                          >
                            View Author
                          </button>
                        </div>
                      </div>
                    );
                  }).filter(Boolean);
                })()
              ) : (
                <div className="col-span-1 md:col-span-3 text-center border-2 border-dashed border-slate-200/60 dark:border-slate-800/65 p-8 rounded-2xl text-slate-400">
                  <p className="text-sm font-bold">No shared items found</p>
                  <p className="text-xs max-w-xs mx-auto mt-1">Trace other users' feed posts and click "Share" to showcase recommended posts on your profile.</p>
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="card p-6 text-center text-slate-500">
          <p className="font-bold text-lg">User profiles not found</p>
        </div>
      )}

    </div>
  );
}
