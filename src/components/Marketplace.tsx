import React, { useState, useEffect } from 'react';
import { ShoppingBag, ArrowRight, MessageSquare, Plus, AlertCircle, ImageIcon, Sparkles, SlidersHorizontal, User as UserIcon } from 'lucide-react';
import { 
  getLoggedUser, 
  getAllPosts, 
  addPost, 
  demoImage, 
  Post 
} from '../db';

interface MarketplaceProps {
  onSelectUser: (uid: string) => void;
  onNavigateToChat: (uid: string) => void;
}

export default function Marketplace({ onSelectUser, onNavigateToChat }: MarketplaceProps) {
  const me = getLoggedUser();
  const [posts, setPosts] = useState<Post[]>([]);
  const [activeFilter, setActiveCategoryFilter] = useState('All');

  // Input states
  const [titleInput, setTitleInput] = useState('');
  const [descInput, setDescInput] = useState('');
  const [catInput, setCategoryInput] = useState('Development');
  const [autoGen, setAutoGen] = useState(false);
  const [localPhoto, setLocalPhoto] = useState('');

  // Toast indicator
  const [toast, setToast] = useState<{ text: string; type: 'success' | 'danger' } | null>(null);

  const loadData = () => {
    // Only display non-feed or targeted source='marketplace' items, categories match Development/Design etc.
    const all = Object.values(getAllPosts());
    const matched = all.filter(p => p.source === 'marketplace' || p.source === 'post' || !['Daily Update', 'Question'].includes(p.category));
    setPosts(matched);
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 2000);
    return () => clearInterval(interval);
  }, []);

  const triggerToast = (text: string, type: 'success' | 'danger' = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Convert files to DataURLs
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

  const handleLocalPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        const file = e.target.files[0];
        const res = await fileToDataURL(file);
        setLocalPhoto(res);
      } catch (err) {
        console.error("Local post attachment load failed:", err);
      }
    }
  };

  const handleCreatePost = () => {
    const titleVal = titleInput.trim();
    const descVal = descInput.trim();

    if (!titleVal || !descVal) {
      triggerToast("Title and Description are required", "danger");
      return;
    }

    if (!me) {
      triggerToast("Logged user context lost", "danger");
      return;
    }

    // Custom header generator using standard or AI SVG generator
    const imageURL = localPhoto || (autoGen ? demoImage(catInput, titleVal) : '');

    addPost({
      userId: me.uid,
      userName: me.name || me.email,
      userEmail: me.email,
      userPhoto: me.photoURL,
      title: titleVal,
      description: descVal,
      category: catInput,
      imageURL: imageURL || undefined,
      source: 'marketplace'
    });

    setTitleInput('');
    setDescInput('');
    setCategoryInput('Development');
    setLocalPhoto('');
    setAutoGen(false);

    loadData();
    triggerToast("Your Marketplace offer is now live!", "success");
  };

  // Filter listings
  const filteredPosts = activeFilter === 'All' 
    ? posts 
    : posts.filter(p => p.category === activeFilter);

  const filtersList = ['All', 'Development', 'Design', 'Marketing', 'Writing', 'Music', 'Language', 'Other'];

  return (
    <div className="space-y-6 animate-fade-in relative">
      
      {/* Toast Alert */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-xl border flex items-center gap-2 text-xs font-bold shadow-lg animate-bounce ${
          toast.type === 'success' 
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-800 dark:text-emerald-300' 
            : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-955/20 dark:border-rose-800 dark:text-rose-300'
        }`}>
          <AlertCircle size={16} />
          <span>{toast.text}</span>
        </div>
      )}

      <div>
        <span className="eyebrow">Skills Marketplace</span>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-1">Marketplace</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Create premium target offers, specify what skills you swap, and connect directly.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-10 gap-6 items-start">
        
        {/* Left Side: Create form sticky column */}
        <div className="md:col-span-4 card p-6 space-y-4 md:sticky md:top-5 self-start text-left">
          <div className="flex gap-2 items-center text-slate-900 dark:text-white">
            <ShoppingBag className="text-cyan-500" size={20} />
            <h2 className="font-extrabold text-lg">Create Swap Post</h2>
          </div>

          <div className="space-y-3.5">
            <div>
              <label className="block text-slate-600 dark:text-slate-400 text-xs font-bold mb-1">Title</label>
              <input
                type="text"
                placeholder="e.g. Teach Web Basic Design"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                className="custom-input py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-slate-600 dark:text-slate-400 text-xs font-bold mb-1">Category Category</label>
              <select
                value={catInput}
                onChange={(e) => setCategoryInput(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl text-xs font-bold text-slate-850 dark:text-slate-150"
              >
                <option>Development</option>
                <option>Design</option>
                <option>Marketing</option>
                <option>Writing</option>
                <option>Music</option>
                <option>Language</option>
                <option>Other</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-600 dark:text-slate-400 text-xs font-bold mb-1">Description Details</label>
              <textarea
                placeholder="Declare swap requirements..."
                value={descInput}
                onChange={(e) => setDescInput(e.target.value)}
                className="custom-input py-2 text-xs h-20"
              />
            </div>

            {/* Check overlay option */}
            <div className="flex items-center justify-between py-2 border-t border-b border-slate-100 dark:border-slate-800/80">
              <span className="text-xs font-extrabold text-slate-800 dark:text-slate-250 flex items-center gap-1">
                <Sparkles size={13} className="text-cyan-500" />
                <span>Render AI header illustration</span>
              </span>
              <input
                type="checkbox"
                checked={autoGen}
                onChange={(e) => setAutoGen(e.target.checked)}
                className="w-4 h-4 text-cyan-500 rounded-md accent-cyan-500"
              />
            </div>

            {/* Photo Attachment Container */}
            <div className="p-3 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50 dark:bg-slate-900/40 text-center">
              <label className="cursor-pointer inline-flex items-center gap-1 font-bold text-xs text-slate-500 hover:text-cyan-500">
                <ImageIcon size={14} className="text-cyan-500 flex-shrink-0" />
                <span>Upload cover picture</span>
                <input type="file" accept="image/*" onChange={handleLocalPhotoUpload} className="hidden" />
              </label>

              {localPhoto && (
                <div className="mt-3 relative w-full h-24 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                  <img src={localPhoto} alt="Header post preview" className="w-full h-full object-cover" />
                  <button 
                    onClick={() => setLocalPhoto('')}
                    className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center font-bold text-xs"
                  >
                    ×
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={handleCreatePost}
              className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-extrabold text-xs rounded-xl shadow-md transition pointer-events-auto"
            >
              Publish Offer
            </button>
          </div>
        </div>

        {/* Right Side: Post items List container */}
        <div className="md:col-span-6 space-y-4">
          
          {/* Top filter select header */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 select-none items-center">
            <SlidersHorizontal size={14} className="text-slate-400 mt-0.5 flex-shrink-0" />
            {filtersList.map(f => {
              const active = activeFilter === f;
              return (
                <button
                  key={f}
                  onClick={() => setActiveCategoryFilter(f)}
                  className={`
                    px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap cursor-pointer transition
                    ${active 
                      ? 'bg-cyan-500 text-white shadow-sm shadow-cyan-500/10' 
                      : 'bg-card border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-900/60'}
                  `}
                >
                  {f}
                </button>
              );
            })}
          </div>

          {/* Grid listing */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPosts.length > 0 ? (
              filteredPosts.map(p => {
                const isMyPost = me?.uid === p.userId;
                return (
                  <div key={p.id} className="card p-5 flex flex-col justify-between text-left">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="tag text-[9px] scale-90 -translate-x-1">{p.category}</span>
                        <span className="text-[10px] text-slate-400">{new Date(p.createdAt).toLocaleDateString()}</span>
                      </div>

                      <h3 className="font-extrabold text-base text-slate-900 dark:text-white mb-2 leading-snug truncate">
                        {p.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 mb-4 leading-relaxed">
                        {p.description}
                      </p>
                    </div>

                    {p.imageURL && (
                      <div className="w-full h-24 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-900 shadow-inner mb-4 flex-shrink-0">
                        <img src={p.imageURL} alt={p.title} className="w-full h-full object-cover select-none pointer-events-none" />
                      </div>
                    )}

                    {/* Author block details */}
                    <div className="flex gap-2.5 items-center p-2 rounded-xl bg-slate-50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800 mb-4 flex-shrink-0">
                      <button
                        onClick={() => onSelectUser(p.userId)}
                        className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center bg-gradient-to-tr from-emerald-400 to-cyan-500 text-white font-extrabold text-xs shadow-xs"
                      >
                        {p.userPhoto ? (
                          <img src={p.userPhoto} alt={p.userName} />
                        ) : (
                          (p.userName || 'U').substring(0, 1).toUpperCase()
                        )}
                      </button>

                      <div className="min-w-0">
                        <button
                          onClick={() => onSelectUser(p.userId)}
                          className="block font-black text-xs text-slate-905 dark:text-white hover:underline truncate"
                        >
                          {p.userName}
                        </button>
                        <span className="block text-[9px] text-slate-400 mt-0.5 leading-none">Publisher Author</span>
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="grid grid-cols-2 gap-2 mt-auto">
                      <button
                        onClick={() => onSelectUser(p.userId)}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <UserIcon size={12} />
                        <span>Profile</span>
                      </button>

                      <button
                        onClick={() => {
                          if (isMyPost) return;
                          onNavigateToChat(p.userId);
                        }}
                        disabled={isMyPost}
                        className={`px-2 py-1.5 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1 cursor-pointer shadow-xs ${
                          isMyPost
                            ? 'bg-slate-100 dark:bg-slate-900/60 text-slate-400 border border-slate-200 dark:border-slate-800 cursor-not-allowed'
                            : 'bg-gradient-to-r from-emerald-500 to-cyan-500 hover:opacity-95 text-white'
                        }`}
                      >
                        <MessageSquare size={12} />
                        <span>{isMyPost ? 'Your post' : 'Contact seller'}</span>
                      </button>
                    </div>

                  </div>
                );
              })
            ) : (
              <div className="col-span-1 md:col-span-2 text-center card p-8 text-slate-400">
                <p className="text-sm font-bold">No marketplace requests found</p>
                <p className="text-xs max-w-xs mx-auto mt-1">Select other category filters above or register one using the left swap composer.</p>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
