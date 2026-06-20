import { User, Post, Message } from './types';
export type { User, Post, Message };

const PREFIX = "skillswape_ai_";

// Palettes for categories
const palettes: Record<string, string[]> = {
  Development: ['#dbeafe', '#2563eb', '#0f172a'],
  Design: ['#fce7f3', '#db2777', '#111827'],
  Marketing: ['#dcfce7', '#16a34a', '#052e16'],
  Writing: ['#fef3c7', '#d97706', '#431407'],
  Other: ['#ede9fe', '#7c3aed', '#1e1b4b'],
  Music: ['#fee2e2', '#e11d48', '#3f0a18'],
  Language: ['#ccfbf1', '#0f766e', '#042f2e'],
  Question: ['#e0f2fe', '#0284c7', '#082f49'],
  Offer: ['#f0fdf4', '#22c55e', '#052e16'],
  'Daily Update': ['#f8fafc', '#64748b', '#0f172a']
};

export function demoImage(category: string, label: string): string {
  const colors = palettes[category] || palettes.Other;
  const safeLabel = label || category || 'SkillSwape';
  const icon = category === 'Development' ? '</>' : category === 'Design' ? '✦' : category === 'Marketing' ? '↗' : category === 'Writing' ? '✎' : category === 'Music' ? '♫' : category === 'Language' ? 'A+' : 'S';
  
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="700" viewBox="0 0 1200 700">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${colors[0]}"/>
        <stop offset="1" stop-color="#ffffff"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="700" rx="44" fill="url(#g)"/>
    <circle cx="1010" cy="120" r="170" fill="${colors[1]}" opacity="0.12"/>
    <circle cx="170" cy="590" r="210" fill="${colors[1]}" opacity="0.10"/>
    <rect x="70" y="70" width="1060" height="560" rx="36" fill="white" opacity="0.72" stroke="${colors[1]}" stroke-opacity="0.25"/>
    <circle cx="190" cy="210" r="82" fill="${colors[1]}" opacity="0.96"/>
    <text x="190" y="232" font-size="54" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" fill="white">${icon}</text>
    <text x="310" y="190" font-size="36" font-family="Arial, sans-serif" font-weight="900" fill="${colors[2]}">SkillSwape AI</text>
    <text x="310" y="250" font-size="58" font-family="Arial, sans-serif" font-weight="900" fill="${colors[2]}">${safeLabel}</text>
    <text x="310" y="310" font-size="25" font-family="Arial, sans-serif" font-weight="700" fill="${colors[1]}">${category || 'Skill Post'}</text>
    <rect x="310" y="370" width="620" height="20" rx="10" fill="${colors[1]}" opacity="0.18"/>
    <rect x="310" y="415" width="500" height="20" rx="10" fill="${colors[1]}" opacity="0.13"/>
    <rect x="310" y="500" width="220" height="54" rx="18" fill="${colors[1]}" opacity="0.92"/>
    <text x="420" y="535" font-size="20" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" fill="white">View Post</text>
  </svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

const demoUsers: User[] = [
  {
    uid: "demo_ayesha",
    name: "Ayesha Khan",
    email: "ayesha@skillswape.local",
    photoURL: "",
    bio: "UI/UX designer. I can design clean mobile app screens and landing pages.",
    skills: ["Figma", "UI Design", "Branding"],
    location: "Karachi, Pakistan",
    role: "UI/UX Designer",
    createdAt: "2026-06-01T09:00:00.000Z"
  },
  {
    uid: "demo_bilal",
    name: "Bilal Ahmed",
    email: "bilal@skillswape.local",
    photoURL: "",
    bio: "Frontend developer. I teach HTML, CSS and JavaScript with real projects.",
    skills: ["HTML", "CSS", "JavaScript", "React"],
    location: "Lahore, Pakistan",
    role: "Frontend Developer",
    createdAt: "2026-06-02T09:00:00.000Z"
  },
  {
    uid: "demo_sara",
    name: "Sara Malik",
    email: "sara@skillswape.local",
    photoURL: "",
    bio: "Digital marketer. I help with SEO, content plans and social media campaigns.",
    skills: ["SEO", "Marketing", "Content Strategy"],
    location: "Islamabad, Pakistan",
    role: "Digital Marketer",
    createdAt: "2026-06-03T09:00:00.000Z"
  },
  {
    uid: "demo_hassan",
    name: "Hassan Raza",
    email: "hassan@skillswape.local",
    photoURL: "",
    bio: "Video editor and motion designer for reels, ads and YouTube content.",
    skills: ["Video Editing", "After Effects", "Reels"],
    location: "Rawalpindi, Pakistan",
    role: "Video Editor",
    createdAt: "2026-06-04T09:00:00.000Z"
  },
  {
    uid: "ai_mentor",
    name: "Ali Mentor",
    email: "mentor@skillswape.local",
    photoURL: "",
    bio: "Hello, I am your official SkillSwape AI Coach. I will help you find the best skills to learn or exchange, and provide expert mentorship!",
    skills: ["Teaching", "Career Guidance", "Gemini Support"],
    location: "Sardarabad, Pakistan",
    role: "AI Chat Partner",
    createdAt: "2026-06-05T09:00:00.000Z"
  }
];

const demoPosts: Post[] = [
  {
    id: "post_web_basic",
    userId: "demo_bilal",
    userName: "Bilal Ahmed",
    userEmail: "bilal@skillswape.local",
    userPhoto: "",
    title: "I will teach HTML CSS JavaScript from zero",
    category: "Development",
    description: "Complete beginner friendly web development lessons with practical website projects.",
    imageURL: demoImage("Development", "Web Development"),
    source: "marketplace",
    createdAt: "2026-06-05T10:15:00.000Z"
  },
  {
    id: "post_figma",
    userId: "demo_ayesha",
    userName: "Ayesha Khan",
    userEmail: "ayesha@skillswape.local",
    userPhoto: "",
    title: "Professional Figma UI design for your app",
    category: "Design",
    description: "I can design modern dashboard, mobile app and landing page UI. Skill exchange also accepted.",
    imageURL: demoImage("Design", "Figma UI Design"),
    source: "marketplace",
    createdAt: "2026-06-05T11:00:00.000Z"
  },
  {
    id: "post_seo",
    userId: "demo_sara",
    userName: "Sara Malik",
    userEmail: "sara@skillswape.local",
    userPhoto: "",
    title: "SEO audit and content strategy help",
    category: "Marketing",
    description: "Get keyword ideas, content plan and basic SEO fixes for your website or startup in Karachi.",
    imageURL: demoImage("Marketing", "SEO Strategy"),
    source: "marketplace",
    createdAt: "2026-06-06T12:30:00.000Z"
  },
  {
    id: "post_video",
    userId: "demo_hassan",
    userName: "Hassan Raza",
    userEmail: "hassan@skillswape.local",
    userPhoto: "",
    title: "Reels and YouTube shorts editing",
    category: "Other",
    description: "Fast video edits with captions, transitions and modern social media styles. Teach me basic copywriting in exchange!",
    imageURL: demoImage("Other", "Video Editing"),
    source: "marketplace",
    createdAt: "2026-06-06T13:45:00.000Z"
  },
  {
    id: "post_copy",
    userId: "demo_sara",
    userName: "Sara Malik",
    userEmail: "sara@skillswape.local",
    userPhoto: "",
    title: "Landing page copywriting for startups",
    category: "Writing",
    description: "I will write clear hero texts, features, and highly compelling CTA copywriting for your digital product page.",
    imageURL: demoImage("Writing", "Copywriting"),
    source: "marketplace",
    createdAt: "2026-06-07T08:20:00.000Z"
  },
  {
    id: "post_logo",
    userId: "demo_ayesha",
    userName: "Ayesha Khan",
    userEmail: "ayesha@skillswape.local",
    userPhoto: "",
    title: "Logo and brand kit design",
    category: "Design",
    description: "Minimal logo, color palette and comprehensive typography guide for your promising new brand.",
    imageURL: demoImage("Design", "Brand Kit"),
    source: "marketplace",
    createdAt: "2026-06-07T09:10:00.000Z"
  }
];

export function seedLocalStorage() {
  if (typeof window === "undefined") return;
  
  if (!localStorage.getItem(PREFIX + "seeded_v4")) {
    const usersObj: Record<string, User> = {};
    demoUsers.forEach(u => {
      usersObj[u.uid] = u;
    });
    localStorage.setItem(PREFIX + "users", JSON.stringify(usersObj));

    const postsObj: Record<string, Post> = {};
    demoPosts.forEach(p => {
      postsObj[p.id] = p;
    });
    localStorage.setItem(PREFIX + "posts", JSON.stringify(postsObj));

    localStorage.setItem(PREFIX + "seeded_v4", "yes");
  }
}

// Ensure seeded on module load
seedLocalStorage();

// Auth Helpers
export function getCurrentUid(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(PREFIX + "current_user") || "";
}

export function getLoggedUser(): User | null {
  const uid = getCurrentUid();
  if (!uid) return null;
  const users = getAllUsers();
  return users[uid] || null;
}

export function setLoggedUid(uid: string) {
  if (typeof window === "undefined") return;
  if (uid) {
    localStorage.setItem(PREFIX + "current_user", uid);
  } else {
    localStorage.removeItem(PREFIX + "current_user");
  }
}

// Users Database
export function getAllUsers(): Record<string, User> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(PREFIX + "users") || "{}");
  } catch (e) {
    return {};
  }
}

export function saveUser(user: User) {
  if (typeof window === "undefined") return;
  const users = getAllUsers();
  users[user.uid] = {
    ...users[user.uid],
    ...user,
    updatedAt: new Date().toISOString()
  };
  localStorage.setItem(PREFIX + "users", JSON.stringify(users));

  // Sync with posts by this user
  const posts = getAllPosts();
  let postsChanged = false;
  Object.keys(posts).forEach(pid => {
    if (posts[pid].userId === user.uid) {
      posts[pid].userName = user.name;
      if (user.photoURL !== undefined) posts[pid].userPhoto = user.photoURL;
      posts[pid].userEmail = user.email;
      postsChanged = true;
    }
  });

  if (postsChanged) {
    localStorage.setItem(PREFIX + "posts", JSON.stringify(posts));
  }
}

// Posts Database
export function getAllPosts(): Record<string, Post> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(PREFIX + "posts") || "{}");
  } catch (e) {
    return {};
  }
}

export function addPost(post: Omit<Post, 'id' | 'createdAt'>): Post {
  const posts = getAllPosts();
  const id = "post_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
  const newPost: Post = {
    ...post,
    id,
    createdAt: new Date().toISOString()
  };
  posts[id] = newPost;
  localStorage.setItem(PREFIX + "posts", JSON.stringify(posts));
  return newPost;
}

// Likes system
export function getLikes(): Record<string, string[]> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(PREFIX + "feed_likes") || "{}");
  } catch (e) {
    return {};
  }
}

export function toggleLike(postId: string, userId: string): string[] {
  const likes = getLikes();
  if (!likes[postId]) likes[postId] = [];
  const idx = likes[postId].indexOf(userId);
  if (idx >= 0) {
    likes[postId].splice(idx, 1);
  } else {
    likes[postId].push(userId);
  }
  localStorage.setItem(PREFIX + "feed_likes", JSON.stringify(likes));
  return likes[postId];
}

// Shares system
export interface SharedPost {
  postId: string;
  sharedAt: string;
  sharedBy: string;
  sharedByName: string;
}

export function getShares(): Record<string, SharedPost[]> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(PREFIX + "feed_shares") || "{}");
  } catch (e) {
    return {};
  }
}

export function sharePost(postId: string, userId: string, userName: string): boolean {
  const shares = getShares();
  if (!shares[userId]) shares[userId] = [];
  const exists = shares[userId].some(s => s.postId === postId);
  if (!exists) {
    shares[userId].unshift({
      postId,
      sharedAt: new Date().toISOString(),
      sharedBy: userId,
      sharedByName: userName
    });
    localStorage.setItem(PREFIX + "feed_shares", JSON.stringify(shares));
    return true;
  }
  return false;
}

// Chat system
export function chatKey(uid1: string, uid2: string): string {
  return [uid1, uid2].sort().join("_");
}

export function getChatMessages(uid1: string, uid2: string): Message[] {
  if (typeof window === "undefined") return [];
  const key = PREFIX + "chat_messages_" + chatKey(uid1, uid2);
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch (e) {
    return [];
  }
}

export function addChatMessage(fromUid: string, toUid: string, text: string): Message {
  const key = PREFIX + "chat_messages_" + chatKey(fromUid, toUid);
  const messages = getChatMessages(fromUid, toUid);
  const newMessage: Message = {
    id: "m_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8),
    from: fromUid,
    to: toUid,
    text,
    createdAt: new Date().toISOString()
  };
  messages.push(newMessage);
  localStorage.setItem(key, JSON.stringify(messages));
  return newMessage;
}

// Theme
export function getSavedTheme(): 'light' | 'dark' {
  if (typeof window === "undefined") return "light";
  return (localStorage.getItem(PREFIX + "theme") as 'light' | 'dark') || "light";
}

export function saveTheme(theme: 'light' | 'dark') {
  if (typeof window === "undefined") return;
  localStorage.setItem(PREFIX + "theme", theme);
  document.documentElement.setAttribute("data-theme", theme);
}
