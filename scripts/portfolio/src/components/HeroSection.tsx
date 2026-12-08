import { motion } from 'framer-motion';
import {
  BookOpen,
  Brain,
  Cpu,
  Database,
  Download,
  Rocket,
  Ruler,
  User,
} from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

interface HeroSectionProps {
  onOpenCatalogue: () => void;
  onOpenResume: () => void;
}

export function HeroSection({ onOpenCatalogue, onOpenResume }: HeroSectionProps) {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="home"
      className="relative flex min-h-[calc(100vh-61px)] items-center justify-center overflow-hidden px-4 py-20 sm:px-6 lg:px-8"
    >
      {/* Floating Tech Icon Badges */}
      <motion.div
        animate={{ y: [-8, 8, -8], rotate: [-12, -8, -12] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute top-14 left-6 hidden h-14 w-14 items-center justify-center rounded-2xl border border-blue-500/20 bg-blue-500/10 text-blue-400 backdrop-blur-sm md:flex lg:left-12"
      >
        <Brain className="h-6 w-6" />
      </motion.div>

      <motion.div
        animate={{ y: [8, -8, 8] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute top-28 right-8 hidden h-12 w-12 items-center justify-center rounded-xl border border-purple-500/25 bg-purple-500/10 text-purple-400 backdrop-blur-sm md:flex lg:right-20"
      >
        <Database className="h-5 w-5" />
      </motion.div>

      <motion.div
        animate={{ y: [6, -10, 6] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute bottom-20 left-10 hidden h-14 w-14 items-center justify-center rounded-full border border-cyan-500/20 bg-cyan-500/10 text-cyan-400 backdrop-blur-sm md:flex lg:left-24"
      >
        <Ruler className="h-6 w-6" />
      </motion.div>

      <motion.div
        animate={{ y: [-6, 10, -6], rotate: [10, 14, 10] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute right-6 bottom-28 hidden h-13 w-13 items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 backdrop-blur-sm md:flex lg:right-14"
      >
        <Cpu className="h-6 w-6" />
      </motion.div>

      {/* Center Hero Content */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="relative z-10 mx-auto max-w-4xl text-center"
      >
        <h1 className="font-name text-5xl leading-[1.2] font-bold italic tracking-tight sm:text-6xl md:text-7xl lg:text-[5.25rem]">
          <span className="inline-block bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text px-2 pb-1 text-transparent drop-shadow-[0_6px_26px_rgba(96,165,250,0.35)] [text-shadow:0_0_1px_rgba(255,255,255,0.12)]">
            {PROFILE.firstName}
          </span>
          <br />
          <span className="inline-block bg-gradient-to-r from-indigo-400 via-purple-400 to-violet-400 bg-clip-text px-3 pb-3 text-transparent drop-shadow-[0_6px_26px_rgba(167,139,250,0.35)] [text-shadow:0_0_1px_rgba(255,255,255,0.12)]">
            {PROFILE.lastName}
          </span>
        </h1>

        <p className="font-sans mx-auto mt-6 max-w-2xl text-lg font-medium text-slate-100 sm:text-xl md:text-2xl">
          {PROFILE.role}
        </p>

        <p className="mx-auto mt-4 max-w-xl text-sm italic text-slate-400 sm:text-base">
          {PROFILE.quote}
        </p>

        {/* CTA Button Row */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5 sm:gap-4">
          <button
            type="button"
            onClick={onOpenResume}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-500 hover:shadow-blue-500/40"
          >
            <Download className="h-4 w-4" />
            <span>View Resume</span>
          </button>

          <button
            type="button"
            onClick={() => scrollTo('projects')}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-purple-400/45 bg-purple-500/10 px-6 py-3 text-sm font-semibold text-purple-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-purple-400/75 hover:bg-purple-500/20 hover:text-white"
          >
            <Rocket className="h-4 w-4" />
            <span>Explore Projects</span>
          </button>

          <button
            type="button"
            onClick={() => scrollTo('about')}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-cyan-400/45 bg-cyan-500/10 px-6 py-3 text-sm font-semibold text-cyan-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-400/75 hover:bg-cyan-500/20 hover:text-white"
          >
            <User className="h-4 w-4" />
            <span>About Me</span>
          </button>

          <button
            type="button"
            onClick={onOpenCatalogue}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-400/45 bg-emerald-500/10 px-6 py-3 text-sm font-semibold text-emerald-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400/75 hover:bg-emerald-500/20 hover:text-white"
          >
            <BookOpen className="h-4 w-4" />
            <span>Catalogue</span>
          </button>
        </div>
      </motion.div>
    </section>
  );
}
