import { useState, useEffect, useRef } from 'react';
import { Send, Search, User as UserIcon, HelpCircle } from 'lucide-react';
import { 
  getChatMessages, 
  addChatMessage, 
  getLoggedUser, 
  getAllUsers, 
  User, 
  Message 
} from '../db';
import { MessageSquare } from 'lucide-react';

interface ChatRoomProps {
  initialTargetUid?: string | null;
}

export default function ChatRoom({ initialTargetUid }: ChatRoomProps) {
  const me = getLoggedUser();
  const [selectedContact, setSelectedContact] = useState<User | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [msgInput, setMsgInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const [allContacts, setAllContacts] = useState<User[]>([]);

  useEffect(() => {
    // Collect all contacts
    const list = Object.values(getAllUsers()).filter(u => u.uid !== me?.uid);
    setAllContacts(list);

    // Initial load selection (from routing target)
    if (initialTargetUid) {
      const match = list.find(u => u.uid === initialTargetUid);
      if (match) setSelectedContact(match);
    } else if (list.length > 0 && !selectedContact) {
      setSelectedContact(list[0]);
    }
  }, [initialTargetUid, me?.uid]);

  // Load chat messages when partner or messages list changes
  useEffect(() => {
    if (!me?.uid || !selectedContact?.uid) return;
    
    const loadConversation = () => {
      const msgs = getChatMessages(me.uid, selectedContact.uid);
      setMessages(msgs);
    };

    loadConversation();
    const timer = setInterval(loadConversation, 1500); // Poll local changes
    return () => clearInterval(timer);
  }, [me?.uid, selectedContact?.uid]);

  // Scroll to bottom helper
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const speakMentorPhrase = (userText: string) => {
    const t = userText.toLowerCase();
    const responses = [
      "Haan, main dekh raha hoon. Ye skill-swap ka idea bohot behtareen hai!",
      "Bilkul, professional portfolio clear hona chahiye. Is se relevant swap partners jaldi contact karenge.",
      "Karachi aur Lahore se kafi solid developers is platform par registered hain. Tum design values exchange kar sakte ho.",
      "Zabardast! Visual identity ko enhance karne ke liye Figma tools lazmi seekhein. Design and Code pairing is best.",
      "Agar koi issue aaye to mujhe batayein. Local storage works perfectly, clear cache se save data delete ho sakta hai.",
      "Bohat khoob! Career development ke liye multi-disciplinary skills seekhna bohot barda upgrade hai."
    ];
    if (t.includes('hi') || t.includes('salam') || t.includes('hello')) {
      return "Walaikum Assalam! Kaise hain aap? Me 'Ali Mentor', aapka smart skill swap guide hoon. Aaj konse design ya development skills seekhne hain?";
    }
    if (t.includes('figma') || t.includes('design') || t.includes('ui')) {
      return "Great! UI/UX Design ke liye Figma seekhna zaroori hai. Ayesha Khan (Karachi) se design posts check karein, wo branded design tools bati hain.";
    }
    if (t.includes('react') || t.includes('code') || t.includes('js') || t.includes('html')) {
      return "Zabardast! React ya core JS seekhna chahte hain to Bilal Ahmed (Lahore) complete coding zero se advanced guides kar rahe hain.";
    }
    if (t.includes('seo') || t.includes('marketing')) {
      return "Marketing and SEO ke liye Sara Malik se guide lein. Wo landing pages content, search optimization tags behtareen likhti hain.";
    }
    return responses[Math.floor(Math.random() * responses.length)];
  };

  const handleSendMessage = async () => {
    const text = msgInput.trim();
    if (!text || !me?.uid || !selectedContact?.uid) return;

    // Save outbound user message
    addChatMessage(me.uid, selectedContact.uid, text);
    setMsgInput('');
    
    // Refresh list locally
    setMessages(getChatMessages(me.uid, selectedContact.uid));
    
    // Typing delay
    setIsTyping(true);
    const delay = 2000 + Math.random() * 1000;

    setTimeout(async () => {
      if (selectedContact.uid === 'ai_mentor') {
        // REAL Server-Side Gemini API Request!
        try {
          // Grab direct history to feed Gemini for rich context
          const currentConversation = getChatMessages(me.uid, selectedContact.uid);
          const formattedHistory = currentConversation.slice(-5, -1).map(m => ({
            role: m.from === me.uid ? 'user' : 'model',
            text: m.text
          }));

          const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              message: text,
              history: formattedHistory
            })
          });

          if (response.ok) {
            const data = await response.json();
            if (data && data.text) {
              addChatMessage(selectedContact.uid, me.uid, data.text);
            } else {
              addChatMessage(selectedContact.uid, me.uid, "Sir, standard AI response check load failed. Please double check logs.");
            }
          } else {
            // Failed? Let's use clean fallbacks so it never crashes!
            const fallbackText = speakMentorPhrase(text);
            addChatMessage(selectedContact.uid, me.uid, fallbackText);
          }
        } catch (err) {
          console.error("Gemini API server-route call error, using local fallback:", err);
          const fallbackText = speakMentorPhrase(text);
          addChatMessage(selectedContact.uid, me.uid, fallbackText);
        }
      } else {
        // Fallback for regular mock contacts
        const generalReplies = [
          "Haan, acha laga sunke. Ye exchange ho sakta hai.",
          "Perfect! Mujhe design files email kar do ya project check karwa dena.",
          "Theek hai, main kal available hoon online chat par.",
          "Great! Mere checks done ho gaye hain.",
          "Hahaha, sahi baat hai bro. Let's arrange a call next week."
        ];
        const randomReply = generalReplies[Math.floor(Math.random() * generalReplies.length)];
        addChatMessage(selectedContact.uid, me.uid, randomReply);
      }
      
      setIsTyping(false);
      setMessages(getChatMessages(me.uid, selectedContact.uid));
    }, delay);
  };

  const getAvatarContent = (u: User) => {
    if (u.photoURL) {
      return <img src={u.photoURL} alt={u.name} className="w-full h-full object-cover" />;
    }
    return (u.name || 'U').trim().substring(0, 1).toUpperCase();
  };

  const filteredContacts = allContacts.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.role || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in relative">
      <div>
        <span className="eyebrow">Smart Messenger</span>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-1">Skilled Chat</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Connect instantly with skilled peers. Chat with <strong className="text-cyan-500">Ali Mentor</strong> to access real Gemini-powered exchange consulting!
        </p>
      </div>

      <div className="card h-[550px] overflow-hidden grid grid-cols-1 md:grid-cols-10 border border-slate-200 dark:border-slate-800">
        
        {/* Left contacts list pane */}
        <div className="md:col-span-3 border-r border-slate-200 dark:border-slate-800/80 p-4 flex flex-col h-full bg-slate-50/50 dark:bg-slate-900/10">
          <div className="relative mb-3">
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="custom-input pl-10 h-10 py-1.5 text-xs rounded-xl"
            />
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
          </div>

          <div className="flex-1 overflow-y-auto space-y-1 pr-1">
            {filteredContacts.map(c => {
              const uSelected = selectedContact?.uid === c.uid;
              const isAi = c.uid === 'ai_mentor';
              return (
                <button
                  key={c.uid}
                  onClick={() => setSelectedContact(c)}
                  className={`
                    w-full flex gap-3 p-2.5 rounded-xl text-left border cursor-pointer transition
                    ${uSelected 
                      ? 'bg-cyan-500/10 border-cyan-500/25 dark:bg-cyan-500/10' 
                      : 'bg-transparent border-transparent hover:bg-slate-100 dark:hover:bg-slate-900/50'}
                  `}
                >
                  <div className={`
                    w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm text-white flex-shrink-0 relative border
                    ${isAi 
                      ? 'bg-gradient-to-tr from-cyan-400 to-blue-500 border-cyan-400/25 shadow-md shadow-cyan-500/10' 
                      : 'bg-gradient-to-tr from-slate-400 to-slate-500 border-slate-200/20'}
                  `}>
                    {getAvatarContent(c)}
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white dark:border-slate-900" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">{c.name}</h4>
                      {isAi && <span className="text-[9px] px-1.5 py-0.2 rounded-full font-black uppercase text-cyan-600 bg-cyan-150 border border-cyan-200">AI</span>}
                    </div>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate leading-tight mt-0.5">
                      {c.role || 'Member'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right chat message frame */}
        <div className="md:col-span-7 flex flex-col h-full bg-white dark:bg-slate-950/20">
          {selectedContact ? (
            <>
              {/* Chat room header */}
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/25 dark:bg-slate-900/10">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center bg-gradient-to-tr from-emerald-400 to-cyan-500 text-white font-extrabold text-xs shadow-sm">
                    {getAvatarContent(selectedContact)}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-950 dark:text-white leading-tight">
                      {selectedContact.name}
                    </h3>
                    <p className="text-[10px] text-emerald-500 flex items-center gap-1 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>Online and matches ready</span>
                    </p>
                  </div>
                </div>

                <div className="text-slate-400 text-xs font-semibold select-none flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900 px-2.5 py-1 rounded-xl border border-slate-200/50 dark:border-slate-800">
                  <HelpCircle size={14} className="text-cyan-500" />
                  <span>Interactive</span>
                </div>
              </div>

              {/* Chat text panel list */}
              <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-slate-50/30 dark:bg-slate-950/5">
                {messages.length > 0 ? (
                  messages.map(msg => {
                    const isMe = msg.from === me?.uid;
                    return (
                      <div
                        key={msg.id}
                        className={`max-w-[75%] rounded-2xl p-3.5 shadow-xs border text-xs leading-relaxed ${
                          isMe
                            ? 'ml-auto bg-gradient-to-r from-emerald-500 to-cyan-500 text-white border-transparent'
                            : 'bg-white border-slate-200/60 dark:bg-slate-900 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                        <span className={`block text-[9px] text-right mt-1.5 opacity-65 font-bold`}>
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <div className="h-full flex flex-col justify-center items-center text-center text-slate-400 dark:text-slate-600 p-8 space-y-1 select-none">
                    <MessageSquare size={36} className="text-slate-300 dark:text-slate-800 mb-1" />
                    <p className="font-bold text-sm">Send a message to load matches</p>
                    <p className="text-[11px] max-w-xs">{selectedContact.uid === 'ai_mentor' ? 'Ask Ali Coach on Figma tools, UI components, HTML designs, SEO marketing hints, and portfolio ideas!' : 'Talk about exchange timings, skill swapping topics, and meeting channels.'}</p>
                  </div>
                )}

                {/* AI Typing indicator bubble */}
                {isTyping && (
                  <div className="max-w-[120px] bg-white border border-slate-200/60 dark:bg-slate-900 dark:border-slate-800 rounded-xl p-3 items-center flex gap-1 shadow-sm select-none">
                    <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Dynamic bottom message send input bar */}
              <div className="p-3 border-t border-slate-200 dark:border-slate-800 flex gap-2 items-center bg-white dark:bg-slate-900/10">
                <input
                  type="text"
                  placeholder="Type a skilled message..."
                  value={msgInput}
                  onChange={(e) => setMsgInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendMessage();
                  }}
                  className="custom-input h-11 py-1 px-4 text-xs rounded-xl"
                />
                <button
                  onClick={handleSendMessage}
                  className="w-11 h-11 flex-shrink-0 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:opacity-95 text-white flex items-center justify-center rounded-xl transition cursor-pointer shadow-sm shadow-emerald-500/10 pointer-events-auto"
                >
                  <Send size={15} />
                </button>
              </div>
            </>
          ) : (
            <div className="h-full flex items-center justify-center text-center p-8 text-slate-400">
              <p className="font-bold">Chat offline. Please select a user profile to start match swap.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
