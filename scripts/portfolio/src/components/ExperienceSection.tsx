import { motion } from 'framer-motion';
import { Award, Briefcase, Calendar, GraduationCap, Trophy } from 'lucide-react';
import {
  ACHIEVEMENTS,
  EDUCATION_LIST,
  WORK_EXPERIENCE,
} from '../data/portfolioData';

export function ExperienceSection() {
  return (
    <section id="experience" className="relative z-10 px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <h2 className="font-display bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
            Experience &amp; Education
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-400 sm:text-base">
            Internship experience, academic foundation, leadership roles, and recognitions
          </p>
        </motion.div>

        {/* Work Experience */}
        <div className="mt-12 space-y-6">
          {WORK_EXPERIENCE.map((exp, idx) => (
            <motion.div
              key={exp.role}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.05 }}
              className="glass-card rounded-2xl p-6 sm:p-8"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-500/25 bg-blue-500/15 text-blue-400">
                    <Briefcase className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-white sm:text-xl">
                      {exp.role}
                    </h3>
                    <p className="text-sm font-medium text-blue-400">{exp.company}</p>
                  </div>
                </div>
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 text-xs font-medium text-slate-300">
                  <Calendar className="h-3.5 w-3.5 text-cyan-400" />
                  {exp.duration}
                </span>
              </div>

              <ul className="mt-5 space-y-2.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                {exp.highlights.map((item, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex flex-wrap gap-2">
                {exp.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-0.5 text-xs font-medium text-blue-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Education & Achievements Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Education */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="glass-card rounded-2xl p-6 lg:col-span-6"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/15 text-emerald-400">
                <GraduationCap className="h-5 w-5" />
              </span>
              <h3 className="font-display text-lg font-bold text-white">Education</h3>
            </div>

            <div className="mt-5 space-y-3.5">
              {EDUCATION_LIST.map((edu) => (
                <div
                  key={edu.degree}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-display text-sm font-bold text-white">
                      {edu.degree} &bull; {edu.institute}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">{edu.specialization}</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="rounded-md bg-white/[0.06] px-2.5 py-1 font-medium text-slate-300">
                      {edu.year}
                    </span>
                    <span className="rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 font-semibold text-emerald-300">
                      CPI: {edu.cpi}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Positions of Responsibility & Achievements */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="glass-card rounded-2xl p-6 lg:col-span-6"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-500/25 bg-purple-500/15 text-purple-400">
                <Trophy className="h-5 w-5" />
              </span>
              <h3 className="font-display text-lg font-bold text-white">
                Leadership &amp; Achievements
              </h3>
            </div>

            <div className="mt-5 space-y-3">
              {ACHIEVEMENTS.map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.03] p-3.5"
                >
                  <Award
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      item.type === 'Achievement' ? 'text-amber-400' : 'text-purple-400'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-white sm:text-sm">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {item.organization} &bull; {item.date}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
