import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  REVEAL_ANIMATE,
  REVEAL_INITIAL,
  REVEAL_VIEWPORT,
  revealTransition,
} from '../lib/motion';
import {
  Brain,
  Building2,
  GraduationCap,
  Mail,
  MapPin,
  User,
} from 'lucide-react';
import {
  ABOUT_INFO_CARDS,
  ABOUT_JOURNEY,
  PROFILE,
  type AboutInfoItem,
} from '../data/portfolioData';

const INFO_ICONS: Record<AboutInfoItem['icon'], typeof MapPin> = {
  mapPin: MapPin,
  university: Building2,
  graduationCap: GraduationCap,
  brain: Brain,
  mail: Mail,
};

const ACCENT_STYLES: Record<AboutInfoItem['accent'], string> = {
  blue: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
  rose: 'bg-rose-500/15 text-rose-400 border-rose-500/20',
  emerald: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
  purple: 'bg-purple-500/15 text-purple-400 border-purple-500/20',
  cyan: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/20',
};

function InteractiveProfilePortrait() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const targetRef = useRef({ rx: 0, ry: 0, tx: 0, ty: 0 });
  const currentRef = useRef({ rx: 0, ry: 0, tx: 0, ty: 0 });
  const [hovered, setHovered] = useState(false);
  const [transformStyle, setTransformStyle] = useState(
    'perspective(750px) rotateX(0deg) rotateY(0deg)',
  );
  const [imageParallax, setImageParallax] = useState('translate3d(0px, 0px, 0px) scale(1)');

  useEffect(() => {
    let active = true;
    const tick = () => {
      if (!active) return;
      const cur = currentRef.current;
      const tgt = targetRef.current;

      cur.rx += (tgt.rx - cur.rx) * 0.14;
      cur.ry += (tgt.ry - cur.ry) * 0.14;
      cur.tx += (tgt.tx - cur.tx) * 0.14;
      cur.ty += (tgt.ty - cur.ty) * 0.14;

      const isSettled =
        Math.abs(tgt.rx - cur.rx) < 0.01 &&
        Math.abs(tgt.ry - cur.ry) < 0.01 &&
        Math.abs(tgt.tx - cur.tx) < 0.01 &&
        Math.abs(tgt.ty - cur.ty) < 0.01;

      setTransformStyle(
        `perspective(750px) rotateX(${cur.rx.toFixed(2)}deg) rotateY(${cur.ry.toFixed(2)}deg)`,
      );
      setImageParallax(
        `translate3d(${cur.tx.toFixed(2)}px, ${cur.ty.toFixed(2)}px, 0px) scale(${hovered ? 1.02 : 1})`,
      );

      if (!isSettled || hovered) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(tick);
    }

    return () => {
      active = false;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [hovered]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    // Smooth ±4.5° 3D tilt, ±3px subtle parallax
    targetRef.current = {
      rx: -ny * 9,
      ry: nx * 9,
      tx: nx * 6,
      ty: ny * 6,
    };
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    setHovered(true);
  };

  const handlePointerLeave = () => {
    setHovered(false);
    targetRef.current = { rx: 0, ry: 0, tx: 0, ty: 0 };
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      style={{ transform: transformStyle, transformStyle: 'preserve-3d' }}
      className="relative shrink-0 will-change-transform"
    >
      <div className="relative h-36 w-36 overflow-hidden rounded-2xl border border-white/20 bg-slate-900 shadow-xl sm:h-40 sm:w-40">
        <img
          src="/assets/profile.jpg"
          alt={PROFILE.fullName}
          style={{ transform: imageParallax }}
          className="h-full w-full object-cover object-top will-change-transform"
        />
      </div>
    </div>
  );
}

export function AboutSection() {
  return (
    <section id="about" className="relative z-10 px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Section Heading */}
        <motion.div
          initial={REVEAL_INITIAL}
          whileInView={REVEAL_ANIMATE}
          viewport={REVEAL_VIEWPORT}
          transition={revealTransition(0)}
          className="text-center"
        >
          <h2 className="font-display bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
            About Me
          </h2>
        </motion.div>

        {/* Balanced Two-Column Layout */}
        <div className="mt-12 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          {/* Left Column: Professional Journey */}
          <div className="flex flex-col lg:col-span-6">
            <motion.div
              initial={REVEAL_INITIAL}
              whileInView={REVEAL_ANIMATE}
              viewport={REVEAL_VIEWPORT}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.99 }}
              transition={revealTransition(0)}
              className="glass-card flex h-full flex-col justify-center rounded-2xl p-6 sm:p-8"
            >
              <div className="flex items-center gap-3.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/25 bg-blue-500/15 text-blue-400">
                  <User className="h-5 w-5" />
                </span>
                <h3 className="font-display text-lg font-bold text-white sm:text-xl">
                  Professional Journey
                </h3>
              </div>
              <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                {ABOUT_JOURNEY.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right Column: Profile Portrait Card + Aligned Info Grid */}
          <div className="flex flex-col gap-4 lg:col-span-6">
            {/* Profile Photo Glass Card */}
            <motion.div
              initial={REVEAL_INITIAL}
              whileInView={REVEAL_ANIMATE}
              viewport={REVEAL_VIEWPORT}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.985 }}
              transition={revealTransition(1)}
              className="glass-card group flex flex-col items-center gap-5 rounded-2xl p-5 sm:flex-row sm:p-6"
            >
              <InteractiveProfilePortrait />

              <div className="text-center sm:text-left">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Open to Data Science &amp; AI/ML Roles
                </span>
                <h3 className="font-display mt-3 text-xl font-bold text-white sm:text-2xl">
                  {PROFILE.fullName}
                </h3>
                <p className="mt-1 text-xs font-medium text-blue-300 sm:text-sm">
                  {PROFILE.role}
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  ANITS (Andhra University) &bull; B.Tech ECE (2026)
                </p>
              </div>
            </motion.div>

            {/* 5 Info Cards: 2x2 grid + full-width email */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {ABOUT_INFO_CARDS.map((card, idx) => {
                const Icon = INFO_ICONS[card.icon];
                const isLastOdd =
                  ABOUT_INFO_CARDS.length % 2 === 1 && idx === ABOUT_INFO_CARDS.length - 1;

                const content = (
                  <div className="glass-card flex h-full items-center gap-3.5 rounded-xl px-4 py-3.5 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.985]">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${ACCENT_STYLES[card.accent]}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-slate-400">{card.label}</p>
                      <p className="text-xs leading-snug font-semibold text-white sm:text-[13px]">
                        {card.value}
                      </p>
                    </div>
                  </div>
                );

                return (
                  <motion.div
                    key={card.label}
                    initial={REVEAL_INITIAL}
                    whileInView={REVEAL_ANIMATE}
                    viewport={REVEAL_VIEWPORT}
                    transition={revealTransition(idx)}
                    className={isLastOdd ? 'sm:col-span-2' : ''}
                  >
                    {card.href ? (
                      <a href={card.href} className="block h-full focus:outline-none">
                        {content}
                      </a>
                    ) : (
                      content
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
