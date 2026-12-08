import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, X } from 'lucide-react';
import { CATALOGUE_PROJECTS } from '../data/portfolioData';
import { ProjectCard } from './ProjectsSection';

interface CatalogueModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CatalogueModal({ isOpen, onClose }: CatalogueModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const categories = ['All', ...Array.from(new Set(CATALOGUE_PROJECTS.map((p) => p.category)))];

  const filtered =
    selectedCategory === 'All'
      ? CATALOGUE_PROJECTS
      : CATALOGUE_PROJECTS.filter((p) => p.category === selectedCategory);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xl"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-[24px] border border-white/12 bg-[#080d18]/95 shadow-2xl backdrop-blur-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/15 text-emerald-400">
                  <BookOpen className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    Project Catalogue
                  </h3>
                  <p className="text-xs text-slate-400">
                    Browse end-to-end data science &amp; machine learning solutions
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white"
                aria-label="Close project catalogue"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-2 border-b border-white/[0.06] px-6 py-3">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`cursor-pointer rounded-full px-3.5 py-1 text-xs font-medium transition ${
                    selectedCategory === cat
                      ? 'bg-emerald-500 text-slate-950'
                      : 'border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 gap-5 overflow-y-auto p-6 md:grid-cols-2">
              {filtered.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
