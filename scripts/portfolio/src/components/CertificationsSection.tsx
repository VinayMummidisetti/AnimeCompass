import { motion } from 'framer-motion';
import { Calendar, ExternalLink, GraduationCap } from 'lucide-react';
import { CERTIFICATIONS, type Certification } from '../data/portfolioData';
import {
  REVEAL_ANIMATE,
  REVEAL_INITIAL,
  REVEAL_VIEWPORT,
  revealTransition,
} from '../lib/motion';
import { CiscoLogo, EdxLogo, IbmLogo, IiscCenseLogo } from './BrandIcons';

const CERT_BADGE_COLORS: Record<Certification['accent'], string> = {
  blue: 'bg-blue-500/12 border-blue-500/25',
  emerald: 'bg-emerald-500/12 border-emerald-500/25',
  purple: 'bg-purple-500/12 border-purple-500/25',
  orange: 'bg-orange-500/12 border-orange-500/25',
  cyan: 'bg-cyan-500/12 border-cyan-500/25',
};

function IssuerLogo({ logo }: { logo: Certification['logo'] }) {
  if (logo === 'cisco') return <CiscoLogo className="h-9 w-16" />;
  if (logo === 'ibm') return <IbmLogo className="h-8 w-14" />;
  if (logo === 'iisc') return <IiscCenseLogo className="h-10 w-20" />;
  if (logo === 'edx') return <EdxLogo className="h-8 w-14" />;
  return (
    <img
      src="/assets/datamites-logo.png"
      alt="DataMites"
      className="h-10 w-10 object-contain"
    />
  );
}

export function CertificationsSection() {
  return (
    <section id="certifications" className="relative z-10 px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Heading */}
        <motion.div
          initial={REVEAL_INITIAL}
          whileInView={REVEAL_ANIMATE}
          viewport={REVEAL_VIEWPORT}
          transition={revealTransition(0)}
          className="text-center"
        >
          <div className="inline-flex items-center justify-center gap-3">
            <GraduationCap className="h-8 w-8 text-emerald-400 sm:h-9 sm:w-9" />
            <h2 className="font-display bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
              Certifications
            </h2>
          </div>
        </motion.div>

        {/* 5-Card Single Row on Desktop */}
        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {CERTIFICATIONS.map((cert, idx) => {
            const hasPdf = Boolean(cert.credentialUrl);
            const cardInner = (
              <div
                className={`glass-card group flex h-full flex-col items-center rounded-2xl p-5 text-center transition-all duration-300 hover:-translate-y-1.5 ${
                  cert.highlighted
                    ? 'border-emerald-500/45 shadow-lg shadow-emerald-500/10'
                    : 'hover:border-emerald-500/40'
                }`}
              >
                {/* Issuer Logo Badge with Green External Link Dot */}
                <div className="relative">
                  <div
                    className={`flex h-14 w-22 items-center justify-center rounded-xl border px-2.5 ${CERT_BADGE_COLORS[cert.accent]}`}
                  >
                    <IssuerLogo logo={cert.logo} />
                  </div>
                  {hasPdf && (
                    <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white shadow-md shadow-emerald-500/30">
                      <ExternalLink className="h-2.5 w-2.5" />
                    </span>
                  )}
                </div>

                <h3
                  className={`font-display mt-4 text-sm font-bold leading-snug ${
                    cert.highlighted
                      ? 'text-emerald-400'
                      : 'text-white group-hover:text-emerald-300'
                  } transition-colors`}
                >
                  {cert.title}
                </h3>

                <p className="mt-1 text-xs font-medium text-slate-300">{cert.issuer}</p>

                <div className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Calendar className="h-3 w-3" />
                  <span>{cert.date}</span>
                </div>

                <p className="mt-3 flex-1 text-[11px] leading-relaxed text-slate-400">
                  {cert.description}
                </p>

                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 transition-colors group-hover:text-emerald-300">
                  <ExternalLink className="h-3 w-3" />
                  <span>{hasPdf ? 'View Certificate' : 'Verified'}</span>
                </span>
              </div>
            );

            return (
              <motion.div
                key={cert.title}
                initial={REVEAL_INITIAL}
                whileInView={REVEAL_ANIMATE}
                viewport={REVEAL_VIEWPORT}
                transition={revealTransition(idx)}
              >
                {hasPdf ? (
                  <a
                    href={cert.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block h-full focus:outline-none"
                  >
                    {cardInner}
                  </a>
                ) : (
                  cardInner
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
