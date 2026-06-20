import { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface PreloaderProps {
  onComplete: () => void;
}

export default function Preloader({ onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const duration = 3000; // 3 seconds simulation

    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const ratio = Math.min(1, elapsed / duration);
      setProgress(Math.round(ratio * 100));
      
      if (ratio >= 1) {
        clearInterval(interval);
        onComplete();
      }
    }, 50);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center overflow-hidden bg-white dark:bg-[#050816]">
      {/* Background ambient glow matching user style */}
      <div className="absolute top-[-150px] right-[-120px] w-[520px] h-[520px] rounded-full bg-gradient-to-br from-teal-500/20 via-cyan-500/20 to-blue-500/10 blur-[35px]" />
      <div className="absolute bottom-[-140px] left-[-120px] w-[420px] h-[420px] rounded-full bg-gradient-to-br from-cyan-500/15 via-emerald-500/15 to-transparent blur-[45px]" />

      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-[92vw] max-w-[550px] p-6 rounded-[34px] bg-white/75 dark:bg-slate-900/40 border border-slate-200/90 dark:border-slate-800/80 shadow-2xl backdrop-blur-lg text-center"
      >
        <div className="flex items-center justify-center gap-3 mb-6 font-extrabold text-2xl tracking-tight text-slate-950 dark:text-white">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white bg-gradient-to-br from-emerald-500 via-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/20 font-black">
            S
          </div>
          <span>SkillSwape <span className="text-cyan-500">AI</span></span>
        </div>

        {/* Dynamic visual box as a replacement for original welcome video */}
        <div className="relative overflow-hidden rounded-2xl bg-slate-950/5 dark:bg-slate-950/20 border border-slate-200 dark:border-slate-800 p-8 mb-6 shadow-inner h-[280px] flex flex-col justify-center items-center">
          <div className="w-20 h-20 rounded-full animate-bounce bg-cyan-500/10 flex items-center justify-center border border-cyan-500/30 mb-4 text-cyan-400">
            <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
          </div>
          <h4 className="text-lg font-black tracking-tight text-slate-900 dark:text-slate-100 mb-2">Build. Connect. Swap. Learn.</h4>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-[280px]">Connecting professionals globally over shared expertise powered by AI.</p>
        </div>

        <div className="text-cyan-600 dark:text-cyan-400 text-sm font-bold mb-3 tracking-wide">
          Loading your custom SkillSwape experience... {progress}%
        </div>

        {/* Progress Bar */}
        <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden mb-6">
          <motion.div 
            className="h-full bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-600"
            style={{ width: `${progress}%` }}
          />
        </div>

        <button 
          onClick={onComplete}
          className="px-6 py-2.5 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold text-sm shadow-md transition hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          Skip Intro
        </button>
      </motion.div>
    </div>
  );
}
