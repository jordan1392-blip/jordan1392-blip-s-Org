import { BookOpen, Users, Compass, Laptop, Video, Heart } from 'lucide-react';

export default function About() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div>
        <span className="eyebrow">About SkillSwape AI</span>
        <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4">
          Skill exchange made <span className="gradient-text">simple</span>.
        </h1>
        <p className="text-lg text-slate-500 dark:text-slate-400 leading-relaxed">
          SkillSwape AI is a cutting-edge, local-first skill exchange ecosystem designed to bring peers, developers, designers, and marketers together. Share your genius, match with swap partners, and consult our smart AI Mentor for career advice.
        </p>
      </div>

      <div className="grid grid-1 md:grid-cols-3 gap-6">
        <div className="card p-6 flex flex-col justify-between">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 flex items-center justify-center text-cyan-500 mb-4">
            <Users size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Profiles</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Showcase your active portfolio, key bio tags, locations, and precise skills.
            </p>
          </div>
        </div>

        <div className="card p-6 flex flex-col justify-between">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-4">
            <Compass size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Daily Feed</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Connect with posts from the community, like feed items, and share updates into your own feed!
            </p>
          </div>
        </div>

        <div className="card p-6 flex flex-col justify-between">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 mb-4">
            <Laptop size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Marketplace</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Browse structured skill offers, search categories, or publish your own requests with custom graphics.
            </p>
          </div>
        </div>
      </div>

      <div className="card p-8 space-y-6">
        <h2 className="text-2xl font-black tracking-tight text-slate-950 dark:text-white">How it works</h2>
        
        <div className="space-y-4">
          <div className="flex gap-4 items-start">
            <div className="w-8 h-8 rounded-full bg-cyan-500 text-white flex items-center justify-center font-bold flex-shrink-0 text-sm">1</div>
            <div>
              <h4 className="font-bold text-slate-900 dark:text-slate-100">Setup your Profile</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400">Add custom roles, skills list, biological tags, and your location.</p>
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <div className="w-8 h-8 rounded-full bg-cyan-500 text-white flex items-center justify-center font-bold flex-shrink-0 text-sm">2</div>
            <div>
              <h4 className="font-bold text-slate-900 dark:text-slate-100">Publish or Discover Offers</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400">Upload clean marketplace requests. Filter by Development, Design, Writing, or Marketing.</p>
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <div className="w-8 h-8 rounded-full bg-cyan-500 text-white flex items-center justify-center font-bold flex-shrink-0 text-sm">3</div>
            <div>
              <h4 className="font-bold text-slate-900 dark:text-slate-100">Chat & Work Together</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400">Instantly connect via real-time messenger. You can also chat with "Ali Mentor", your AI Co-pilot!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
