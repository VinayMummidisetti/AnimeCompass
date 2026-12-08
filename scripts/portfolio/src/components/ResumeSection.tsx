import { motion } from 'framer-motion';
import { Download, FileText } from 'lucide-react';
import {
  REVEAL_ANIMATE,
  REVEAL_INITIAL,
  REVEAL_VIEWPORT,
  revealTransition,
} from '../lib/motion';

interface ResumeSectionProps {
  onOpenResume?: () => void;
}

export function ResumeSection(_props: ResumeSectionProps) {
  return (
    <section id="resume" className="relative z-10 px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        {/* Heading */}
        <motion.div
          initial={REVEAL_INITIAL}
          whileInView={REVEAL_ANIMATE}
          viewport={REVEAL_VIEWPORT}
          transition={revealTransition(0)}
          className="text-center"
        >
          <div className="inline-flex items-center justify-center gap-3">
            <FileText className="h-8 w-8 text-rose-400 sm:h-9 sm:w-9" />
            <h2 className="font-display bg-gradient-to-r from-rose-400 via-pink-400 to-orange-400 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
              Resume
            </h2>
          </div>
        </motion.div>

        {/* Blurred Partial Resume Preview Card */}
        <motion.div
          initial={REVEAL_INITIAL}
          whileInView={REVEAL_ANIMATE}
          viewport={REVEAL_VIEWPORT}
          transition={revealTransition(1)}
          className="glass-card mt-12 rounded-2xl p-5 sm:p-8"
        >
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-orange-500/25 bg-orange-500/15 text-orange-400">
              <FileText className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-base font-bold text-white sm:text-lg">
                Mummidisetti Vinay — Resume
              </h3>
              <p className="text-xs text-slate-400">Download PDF for full details</p>
            </div>
          </div>

          {/* Partial Blurred PDF Preview (crops out browser grey PDF toolbar) */}
          <div className="relative h-[300px] overflow-hidden rounded-xl border border-white/10 bg-[#0b101d] sm:h-[360px]">
            <iframe
              src="/resume.pdf#toolbar=0&navpanes=0&scrollbar=0&view=FitH"
              title="Mummidisetti Vinay Resume Preview"
              tabIndex={-1}
              className="pointer-events-none -mt-14 h-[460px] w-full scale-[1.02] select-none blur-[3px] sm:h-[520px]"
            />
            {/* Soft dark frosted fade over bottom so full resume isn't directly readable */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080d18] via-[#080d18]/35 to-transparent" />
          </div>

          {/* Download Resume PDF Button */}
          <div className="mt-7 flex justify-center">
            <a
              href="/resume.pdf"
              download="Mummidisetti_Vinay_Resume.pdf"
              className="inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-gradient-to-r from-orange-500 via-rose-500 to-pink-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-rose-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-rose-500/40"
            >
              <Download className="h-4 w-4" />
              <span>Download Resume PDF</span>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
