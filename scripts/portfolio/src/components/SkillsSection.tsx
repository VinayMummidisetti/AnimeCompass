import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Atom,
  BarChart3,
  Brain,
  BrainCircuit,
  Cloud,
  Code2,
  LayoutDashboard,
  Settings,
  TrendingUp,
} from 'lucide-react';
import {
  DOMAIN_PILLARS,
  SKILL_CATEGORIES,
  type DomainPillar,
  type SkillCategory,
} from '../data/portfolioData';
import {
  REVEAL_ANIMATE,
  REVEAL_INITIAL,
  REVEAL_VIEWPORT,
  revealTransition,
} from '../lib/motion';

const PILLAR_ICONS: Record<DomainPillar['icon'], typeof BarChart3> = {
  barChart: BarChart3,
  dashboard: LayoutDashboard,
  brain: BrainCircuit,
  atom: Atom,
};

const PILLAR_STYLES: Record<
  DomainPillar['accent'],
  {
    iconBox: string;
    borderGlow: string;
    topGradient: string;
    tag: string;
    headingHover: string;
  }
> = {
  blue: {
    iconBox: 'bg-blue-500/15 text-blue-400 border-blue-400/30',
    borderGlow:
      'hover:border-blue-400/45 hover:shadow-[0_14px_38px_rgba(59,130,246,0.16)]',
    topGradient: 'from-blue-500/50 via-blue-400/20 to-transparent',
    tag: 'border-blue-400/25 bg-blue-500/10 text-blue-200',
    headingHover: 'group-hover:text-blue-300',
  },
  purple: {
    iconBox: 'bg-purple-500/15 text-purple-400 border-purple-400/30',
    borderGlow:
      'hover:border-purple-400/45 hover:shadow-[0_14px_38px_rgba(168,85,247,0.16)]',
    topGradient: 'from-purple-500/50 via-purple-400/20 to-transparent',
    tag: 'border-purple-400/25 bg-purple-500/10 text-purple-200',
    headingHover: 'group-hover:text-purple-300',
  },
  cyan: {
    iconBox: 'bg-cyan-500/15 text-cyan-400 border-cyan-400/30',
    borderGlow:
      'hover:border-cyan-400/45 hover:shadow-[0_14px_38px_rgba(6,182,212,0.16)]',
    topGradient: 'from-cyan-500/50 via-cyan-400/20 to-transparent',
    tag: 'border-cyan-400/25 bg-cyan-500/10 text-cyan-200',
    headingHover: 'group-hover:text-cyan-300',
  },
  emerald: {
    iconBox: 'bg-emerald-500/15 text-emerald-400 border-emerald-400/30',
    borderGlow:
      'hover:border-emerald-400/45 hover:shadow-[0_14px_38px_rgba(16,185,129,0.16)]',
    topGradient: 'from-emerald-500/50 via-emerald-400/20 to-transparent',
    tag: 'border-emerald-400/25 bg-emerald-500/10 text-emerald-200',
    headingHover: 'group-hover:text-emerald-300',
  },
};

const CATEGORY_ICONS: Record<SkillCategory['icon'], typeof Code2> = {
  code: Code2,
  brain: Brain,
  activity: Activity,
  trendingUp: TrendingUp,
  cloud: Cloud,
  settings: Settings,
};

const CATEGORY_STYLES: Record<
  SkillCategory['accent'],
  {
    iconBox: string;
    spotlightRgb: string;
    pillGlow: string;
    dot: string;
  }
> = {
  blue: {
    iconBox: 'bg-blue-500/15 text-blue-400 border-blue-500/25',
    spotlightRgb: '96, 165, 250',
    pillGlow: 'border-blue-400/60 bg-blue-500/20 text-white shadow-[0_0_16px_rgba(59,130,246,0.35)]',
    dot: 'bg-blue-400',
  },
  purple: {
    iconBox: 'bg-purple-500/15 text-purple-400 border-purple-500/25',
    spotlightRgb: '192, 132, 252',
    pillGlow: 'border-purple-400/60 bg-purple-500/20 text-white shadow-[0_0_16px_rgba(168,85,247,0.35)]',
    dot: 'bg-purple-400',
  },
  cyan: {
    iconBox: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/25',
    spotlightRgb: '34, 211, 238',
    pillGlow: 'border-cyan-400/60 bg-cyan-500/20 text-white shadow-[0_0_16px_rgba(6,182,212,0.35)]',
    dot: 'bg-cyan-400',
  },
  emerald: {
    iconBox: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
    spotlightRgb: '52, 211, 153',
    pillGlow: 'border-emerald-400/60 bg-emerald-500/20 text-white shadow-[0_0_16px_rgba(16,185,129,0.35)]',
    dot: 'bg-emerald-400',
  },
  orange: {
    iconBox: 'bg-orange-500/15 text-orange-400 border-orange-500/25',
    spotlightRgb: '251, 146, 60',
    pillGlow: 'border-orange-400/60 bg-orange-500/20 text-white shadow-[0_0_16px_rgba(249,115,22,0.35)]',
    dot: 'bg-orange-400',
  },
  pink: {
    iconBox: 'bg-pink-500/15 text-pink-400 border-pink-500/25',
    spotlightRgb: '244, 114, 182',
    pillGlow: 'border-pink-400/60 bg-pink-500/20 text-white shadow-[0_0_16px_rgba(236,72,153,0.35)]',
    dot: 'bg-pink-400',
  },
};

function SpotlightSkillCard({
  category,
  index,
  gridMouse,
}: {
  category: SkillCategory;
  index: number;
  gridMouse: { x: number; y: number; active: boolean };
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);

  const Icon = CATEGORY_ICONS[category.icon];
  const style = CATEGORY_STYLES[category.accent];

  // Compute cursor position relative to this card for Linear-style border spotlight
  let relX = -999;
  let relY = -999;
  if (gridMouse.active && cardRef.current) {
    const rect = cardRef.current.getBoundingClientRect();
    relX = gridMouse.x - rect.left;
    relY = gridMouse.y - rect.top;
  }

  return (
    <motion.div
      ref={cardRef}
      initial={REVEAL_INITIAL}
      whileInView={REVEAL_ANIMATE}
      viewport={REVEAL_VIEWPORT}
      transition={revealTransition(index)}
      className="relative overflow-hidden rounded-2xl p-[1px]"
      style={{
        background: gridMouse.active
          ? `radial-gradient(260px circle at ${relX}px ${relY}px, rgba(${style.spotlightRgb}, 0.55), rgba(255, 255, 255, 0.08) 70%)`
          : 'rgba(255, 255, 255, 0.09)',
      }}
    >
      {/* Inner frosted glass card */}
      <div className="relative h-full rounded-[15px] bg-[#0b101d]/92 p-6 backdrop-blur-xl">
        {/* Subtle inner radial surface glow */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[15px] transition-opacity duration-300"
          style={{
            opacity: gridMouse.active ? 1 : 0,
            background: `radial-gradient(240px circle at ${relX}px ${relY}px, rgba(${style.spotlightRgb}, 0.08), transparent 70%)`,
          }}
        />

        <div className="relative z-10 flex items-center gap-3">
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-lg border ${style.iconBox}`}
          >
            <Icon className="h-4 w-4" />
          </span>
          <h3 className="font-display text-base font-bold text-white">{category.title}</h3>
        </div>

        <div className="relative z-10 mt-4 flex flex-wrap gap-2">
          {category.skills.map((skill) => {
            const isHovered = hoveredSkill === skill;
            const isDimmed = hoveredSkill !== null && !isHovered;
            const isExploring = category.exploringSkills?.includes(skill) ?? false;

            return (
              <span
                key={skill}
                onMouseEnter={() => setHoveredSkill(skill)}
                onMouseLeave={() => setHoveredSkill(null)}
                title={isExploring ? 'Exploring' : undefined}
                className={`inline-flex cursor-default items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all duration-200 ${
                  isExploring ? 'border-dashed' : ''
                } ${
                  isHovered
                    ? `scale-105 ${style.pillGlow}`
                    : isDimmed
                      ? 'border-white/[0.06] bg-white/[0.03] text-slate-400 opacity-45'
                      : 'border-white/[0.1] bg-white/[0.04] text-slate-200'
                }`}
              >
                {isExploring && (
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${style.dot}`}
                    aria-label="Exploring"
                  />
                )}
                <span>{skill}</span>
              </span>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

export function SkillsSection() {
  const [gridMouse, setGridMouse] = useState({ x: 0, y: 0, active: false });

  return (
    <section id="skills" className="relative z-10 px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Heading */}
        <motion.div
          initial={REVEAL_INITIAL}
          whileInView={REVEAL_ANIMATE}
          viewport={REVEAL_VIEWPORT}
          transition={revealTransition(0)}
          className="text-center"
        >
          <h2 className="font-display bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
            Core Competencies &amp; Tech Stack
          </h2>
        </motion.div>

        {/* 4 Equal-Height Core Competency Cards */}
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {DOMAIN_PILLARS.map((pillar, idx) => {
            const Icon = PILLAR_ICONS[pillar.icon];
            const style = PILLAR_STYLES[pillar.accent];

            return (
              <motion.article
                key={pillar.title}
                initial={REVEAL_INITIAL}
                whileInView={REVEAL_ANIMATE}
                viewport={REVEAL_VIEWPORT}
                transition={revealTransition(idx)}
                className={`glass-card group relative flex h-full flex-col overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1.5 ${style.borderGlow}`}
              >
                <div
                  className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${style.topGradient} opacity-70 transition-opacity duration-300 group-hover:opacity-100`}
                />

                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-xl border ${style.iconBox} transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                </div>

                <h3
                  className={`font-display mt-5 text-lg leading-snug font-bold text-white transition-colors duration-200 ${style.headingHover}`}
                >
                  {pillar.title}
                </h3>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-300 sm:text-[13px]">
                  {pillar.description}
                </p>
              </motion.article>
            );
          })}
        </div>

        {/* 6-Card Technical Skills Grid with Linear-Style Cursor Spotlight */}
        <div
          onMouseMove={(e) =>
            setGridMouse({ x: e.clientX, y: e.clientY, active: true })
          }
          onMouseLeave={() => setGridMouse((prev) => ({ ...prev, active: false }))}
          className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          {SKILL_CATEGORIES.map((category, idx) => (
            <SpotlightSkillCard
              key={category.title}
              category={category}
              index={idx}
              gridMouse={gridMouse}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
