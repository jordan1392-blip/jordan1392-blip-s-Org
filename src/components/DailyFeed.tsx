import React, { useState, useEffect } from 'react';
import { Newspaper, Heart, Share2, MessageSquare, Image as ImageIcon, Send, Sparkles, AlertCircle, X, Search, Trophy, Briefcase, Flame } from 'lucide-react';
import { 
  getLoggedUser, 
  getAllPosts, 
  getAllUsers, 
  addPost, 
  getLikes, 
  toggleLike, 
  getShares, 
  sharePost, 
  demoImage, 
  Post, 
  User 
} from '../db';

interface DailyFeedProps {
  onSelectUser: (uid: string) => void;
  onNavigateToChat: (uid: string) => void;
}

export default function DailyFeed({ onSelectUser, onNavigateToChat }: DailyFeedProps) {
  const me = getLoggedUser();
  const [posts, setPosts] = useState<Post[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'popular'>('newest');

  // Likes/Shares states
  const [likesState, setLikesState] = useState<Record<string, string[]>>({});
  const [sharesState, setSharesState] = useState<Record<string, any>>({});

  // Message alert state
  const [alert, setAlert] = useState<{ text: string; type: 'success' | 'danger' } | null>(null);

  // Composer Modal States
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newText, setNewText] = useState('');
  const [newCategory, setNewCategory] = useState('Daily Update');
  const [autoGenImage, setAutoGenImage] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState('');

  const loadData = () => {
    setPosts(Object.values(getAllPosts()));
    setUsers(Object.values(getAllUsers()));
    setLikesState(getLikes());
    setSharesState(getShares());
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 2000);
    return () => clearInterval(interval);
  }, []);

  const showAlert = (text: string, type: 'success' | 'danger' = 'success') => {
    setAlert({ text, type });
    setTimeout(() => setAlert(null), 3000);
  };

  // Profile Image Converter
  const fileToDataURL = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
         const img = new Image();
         img.onload = () => {
           const canvas = document.createElement("canvas");
           const maxW = 1000;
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

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        const file = e.target.files[0];
        const dataUrl = await fileToDataURL(file);
        setSelectedPhoto(dataUrl);
      } catch (err) {
        console.error("Local post photo read failed:", err);
      }
    }
  };

  const handlePublishPost = () => {
    const textData = newText.trim();
    if (!textData) {
      showAlert("Post text is required", "danger");
      return;
    }

    if (!me) {
      showAlert("Current user session terminated", "danger");
      return;
    }

    const finalImage = selectedPhoto || (autoGenImage ? demoImage(newCategory, newTitle || textData.slice(0, 20)) : '');

    addPost({
      userId: me.uid,
      userName: me.name || me.email,
      userEmail: me.email,
      userPhoto: me.photoURL,
      title: newTitle.trim() || textData.slice(0, 30) + '...',
      category: newCategory,
      description: textData,
      imageURL: finalImage || undefined,
      source: 'feed'
    });

    setNewTitle('');
    setNewText('');
    setNewCategory('Daily Update');
    setSelectedPhoto('');
    setAutoGenImage(false);
    setIsComposerOpen(false);

    loadData();
    showAlert("Post published on Daily Feed list!", "success");
  };

  const handleLikeClick = (postId: string) => {
    if (!me?.uid) return;
    const activeLikes = toggleLike(postId, me.uid);
    setLikesState(prev => ({
      ...prev,
      [postId]: activeLikes
    }));
  };

  const handleShareClick = (postId: string) => {
    if (!me?.uid) return;
    const ok = sharePost(postId, me.uid, me.name || me.email);
    if (ok) {
      showAlert("Post shared to your Profile Timeline successfully!", "success");
      loadData();
    } else {
      showAlert("This post is already shared to your timeline", "danger");
    }
  };

  // Filtering + Sorting math
  const filteredPosts = posts
    .filter(p => activeCategory === 'All' || p.category === activeCategory)
    .filter(p => {
      const searchContent = `${p.title} ${p.description} ${p.category} ${p.userName}`.toLowerCase();
      return searchContent.includes(searchQuery.toLowerCase());
    });

  const sortedPosts = [...filteredPosts].sort((a, b) => {
    if (sortOrder === 'oldest') {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    if (sortOrder === 'popular') {
      const likesA = likesState[a.id]?.length || 0;
      const likesB = likesState[b.id]?.length || 0;
      return likesB - likesA;
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const getSourceLabel = (p: Post) => {
    return (p.source === 'feed' || ['Daily Update', 'Question'].includes(p.category)) 
      ? 'Daily Feed Post' 
      : 'Marketplace post';
  };

  const categories = ['All', 'Daily Update', 'Development', 'Design', 'Marketing', 'Writing', 'Question', 'Offer'];

  return (
    <div className="animate-fade-in relative">
      
      {/* Alert toast notification */}
      {alert && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-xl border flex items-center gap-2 text-xs font-bold shadow-lg animate-bounce select-none ${
          alert.type === 'success' 
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-800 dark:text-emerald-300' 
            : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/20 dark:border-rose-800 dark:text-rose-300'
        }`}>
          <AlertCircle size={16} />
          <span>{alert.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-10 gap-6 items-start">
        
        {/* Left Side: Daily Timeline */}
        <div className="md:col-span-7 space-y-5">
          
          {/* Main Feed Composer Quick Bar */}
          <div className="card p-5 space-y-4">
            <div className="flex gap-3 items-center">
              <div className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center bg-gradient-to-tr from-emerald-400 to-cyan-500 font-extrabold text-sm text-white shadow-sm flex-shrink-0">
                {me?.photoURL ? (
                  <img src={me.photoURL} alt={me.name} className="w-full h-full object-cover" />
                ) : (
                  (me?.name || 'U').substring(0, 1).toUpperCase()
                )}
              </div>

              <input
                type="text"
                placeholder="What skill are you swapping today?"
                onClick={() => setIsComposerOpen(true)}
                className="custom-input cursor-pointer border-slate-205 py-2.5 text-xs font-semibold select-none bg-slate-50 dark:bg-slate-900/40"
              />
            </div>

            <div className="flex gap-4 items-center justify-around border-t border-slate-100 dark:border-slate-800/60 pt-3 select-none text-[11px] font-black text-slate-500">
              <button onClick={() => { setIsComposerOpen(true); setAutoGenImage(true); }} className="flex items-center gap-1.5 hover:text-cyan-500 cursor-pointer pointer-events-auto">
                <Sparkles size={14} className="text-cyan-500 animate-pulse" />
                <span>AI Auto-Graphics</span>
              </button>

              <button onClick={() => setIsComposerOpen(true)} className="flex items-center gap-1.5 hover:text-emerald-500 cursor-pointer pointer-events-auto">
                <ImageIcon size={14} className="text-emerald-500" />
                <span>Original File</span>
              </button>
            </div>
          </div>

          {/* Filtering row: pills & queries */}
          <div className="space-y-3">
            {/* Horizontal category scroll line */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 select-none">
              {categories.map(cat => {
                const isSelected = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`
                      px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap cursor-pointer transition
                      ${isSelected 
                        ? 'bg-cyan-500 text-white shadow-sm shadow-cyan-500/10' 
                        : 'bg-card border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-900/60'}
                    `}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Sub-search details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Filter posts keywords..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="custom-input pl-10 h-10 py-1.5 text-xs rounded-xl"
                />
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              </div>

              <div className="flex gap-2 justify-end select-none text-xs font-bold text-slate-500">
                <span className="mt-2.5">Sort:</span>
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as any)}
                  className="w-36 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-extrabold text-slate-800 dark:text-slate-200"
                >
                  <option value="newest">Recent first</option>
                  <option value="oldest">Historical first</option>
                  <option value="popular">Highly Liked</option>
                </select>
              </div>
            </div>
          </div>

          {/* Posts Feed Stack */}
          <div className="space-y-5">
            {sortedPosts.length > 0 ? (
              sortedPosts.map(p => {
                const likedList = likesState[p.id] || [];
                const isLiked = likedList.includes(me?.uid || '');
                const sharesList = sharesState[me?.uid || ''] || [];
                const isShared = sharesList.some((s: any) => s.postId === p.id);

                return (
                  <div key={p.id} className="card p-5 space-y-4">
                    
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex gap-3 items-center">
                        <button
                          onClick={() => onSelectUser(p.userId)}
                          className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center bg-gradient-to-tr from-emerald-400 to-cyan-500 font-extrabold text-sm text-white shadow-sm cursor-pointer select-none"
                        >
                          {p.userPhoto ? (
                            <img src={p.userPhoto} alt={p.userName} className="w-full h-full object-cover" />
                          ) : (
                            (p.userName || 'U').substring(0, 1).toUpperCase()
                          )}
                        </button>

                        <div className="text-left">
                          <button
                            onClick={() => onSelectUser(p.userId)}
                            className="block font-black text-sm text-slate-900 dark:text-white leading-tight hover:underline cursor-pointer"
                          >
                            {p.userName}
                          </button>
                          <span className="block text-[10px] text-slate-400 dark:text-slate-500 mt-1 select-none">
                            {getSourceLabel(p)} • {new Date(p.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <span className="tag text-[10px]">{p.category}</span>
                    </div>

                    {/* Post Content */}
                    <div className="space-y-2 text-left">
                      <h3 className="font-extrabold text-lg text-slate-950 dark:text-white leading-snug">{p.title}</h3>
                      <p className="text-xs font-semibold text-slate-600 dark:text-slate-350 leading-relaxed whitespace-pre-wrap">{p.description}</p>
                    </div>

                    {/* Graphic illustration */}
                    {p.imageURL && (
                      <div className="w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 shadow-inner max-h-[350px]">
                        <img 
                          src={p.imageURL} 
                          alt={p.title} 
                          className="w-full h-full object-cover select-none pointer-events-none" 
                        />
                      </div>
                    )}

                    {/* Action Bar */}
                    <div className="flex items-center justify-around select-none border-t border-slate-100 dark:border-slate-800/80 pt-3 text-[11px] font-black text-slate-500">
                      <button 
                        onClick={() => handleLikeClick(p.id)}
                        className={`flex items-center gap-1.5 cursor-pointer pointer-events-auto transition text-xs ${
                          isLiked ? 'text-red-500 font-black' : 'hover:text-red-500'
                        }`}
                      >
                        <Heart size={15} fill={isLiked ? "currentColor" : "none"} className={isLiked ? "text-red-500 animate-pulse" : ""} />
                        <span>Liked{likedList.length > 0 ? ` (${likedList.length})` : ''}</span>
                      </button>

                      <button 
                        onClick={() => handleShareClick(p.id)}
                        className={`flex items-center gap-1.5 cursor-pointer pointer-events-auto transition text-xs ${
                          isShared ? 'text-cyan-500' : 'hover:text-cyan-500'
                        }`}
                      >
                        <Share2 size={15} />
                        <span>{isShared ? 'Shared' : 'Share'}</span>
                      </button>

                      <button 
                        onClick={() => onNavigateToChat(p.userId)}
                        className="flex items-center gap-1.5 hover:text-emerald-500 cursor-pointer pointer-events-auto text-xs"
                      >
                        <MessageSquare size={15} />
                        <span>Connect</span>
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-1 text-center card p-8 text-slate-500">
                <p className="text-sm font-bold">No posts inside this filter match your search query</p>
                <p className="text-xs max-w-xs mx-auto mt-1">Try resetting the category filter pills or type smaller search phrases.</p>
              </div>
            )}
          </div>

        </div>

        {/* Right Side Widgets panel */}
        <div className="md:col-span-3 space-y-5 select-none sticky top-5">
          
          {/* Stats card banner */}
          <div className="card p-5 space-y-3">
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Trophy size={16} className="text-amber-500" />
              <span>General Stats</span>
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-slate-800/50">
                <span className="text-slate-500">Total Posts</span>
                <span className="font-black text-slate-800 dark:text-slate-200">{posts.length}</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-slate-800/50">
                <span className="text-slate-500">Registered Members</span>
                <span className="font-black text-slate-800 dark:text-slate-200">{users.length}</span>
              </div>
              <div className="flex justify-between items-center py-1.5">
                <span className="text-slate-500">Marketplace Offers</span>
                <span className="font-black text-slate-800 dark:text-slate-200">
                  {posts.filter(p => p.source === 'marketplace' || !['Daily Update', 'Question'].includes(p.category)).length}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Active Online Contacts list */}
          <div className="card p-5 space-y-3">
            <h3 className="font-extrabold text-xs text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
              <Briefcase size={15} className="text-cyan-500" />
              <span>Available Swap Matches</span>
            </h3>

            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {users.filter(u => u.uid !== me?.uid).map(u => (
                <button
                  key={u.uid}
                  onClick={() => onSelectUser(u.uid)}
                  className="w-full flex items-center gap-3 p-2 rounded-xl text-left hover:bg-slate-50 dark:hover:bg-slate-900/60 cursor-pointer pointer-events-auto"
                >
                  <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center bg-gradient-to-tr from-emerald-400 to-cyan-500 text-white font-extrabold text-xs shadow-sm flex-shrink-0 relative border border-emerald-500/10">
                    {u.photoURL ? (
                      <img src={u.photoURL} alt={u.name} />
                    ) : (
                      (u.name || 'U').substring(0, 1).toUpperCase()
                    )}
                    <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 border border-white dark:border-slate-950" />
                  </div>

                  <div className="min-w-0">
                    <span className="block font-black text-xs text-slate-900 dark:text-white truncate">{u.name}</span>
                    <span className="block text-[10px] text-slate-400 truncate leading-none mt-0.5">{u.role || 'Member'}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Floating Add Post Composer Modal (Overlay Drawer) */}
      {isComposerOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 dark:bg-black/60 backdrop-blur-xs select-none">
          <div className="card w-full max-w-[520px] overflow-hidden flex flex-col justify-between max-h-[92vh] animate-fade-in border-slate-205">
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/20">
              <h3 className="font-extrabold text-base text-slate-950 dark:text-white">Create a Skilled Post</h3>
              <button 
                onClick={() => setIsComposerOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-650 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Viewport */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 text-left">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 text-xs font-bold mb-1">Title</label>
                <input
                  type="text"
                  placeholder="e.g. Teach React for Figma Basics"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="custom-input py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 text-xs font-bold mb-1">What's on your mind?</label>
                <textarea
                  placeholder="Teach HTML CSS or swap UI plans..."
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  className="custom-input py-2 text-xs h-24"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 text-xs font-bold mb-1">Category Option</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200"
                >
                  <option>Daily Update</option>
                  <option>Development</option>
                  <option>Design</option>
                  <option>Marketing</option>
                  <option>Writing</option>
                  <option>Question</option>
                  <option>Offer</option>
                </select>
              </div>

              {/* Toggles */}
              <div className="flex items-center justify-between py-2 border-t border-b border-slate-100 dark:border-slate-800/80">
                <span className="text-xs font-extrabold text-slate-850 dark:text-slate-150">AI auto-graphics when empty</span>
                <input
                  type="checkbox"
                  checked={autoGenImage}
                  onChange={(e) => setAutoGenImage(e.target.checked)}
                  className="w-4 h-4 text-cyan-500 rounded-md accent-cyan-500"
                />
              </div>

              {/* Photo uploader */}
              <div className="p-3 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50 dark:bg-slate-900/40 text-center">
                <label className="cursor-pointer inline-flex items-center gap-1.5 font-black text-xs text-slate-500 hover:text-cyan-500 py-1 px-3">
                  <ImageIcon size={14} className="text-cyan-500" />
                  <span>Choose custom header picture</span>
                  <input type="file" accept="image/*" onChange={handlePhotoSelect} className="hidden" />
                </label>

                {selectedPhoto && (
                  <div className="mt-3 relative w-full h-24 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800/50">
                    <img src={selectedPhoto} alt="Upload preview" className="w-full h-full object-cover" />
                    <button 
                      onClick={() => setSelectedPhoto('')}
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center font-bold text-xs"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <button
                onClick={handlePublishPost}
                className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-extrabold text-xs rounded-xl shadow-md transition pointer-events-auto"
              >
                Publish Post
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
