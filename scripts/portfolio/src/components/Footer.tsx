import { PROFILE } from '../data/portfolioData';

export function Footer() {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const links = ['about', 'skills', 'projects', 'contact'] as const;

  return (
    <footer className="relative z-10 border-t border-white/[0.08] px-4 py-12 text-center sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <p className="font-display text-lg font-bold text-white">{PROFILE.fullName}</p>
        <p className="mt-1 text-xs text-slate-400 sm:text-sm">{PROFILE.footerRole}</p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 text-xs font-medium text-slate-400 sm:text-sm">
          {links.map((section, idx) => (
            <span key={section} className="inline-flex items-center gap-2.5">
              <a
                href={`#${section}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(section);
                }}
                className="capitalize transition-colors hover:text-white"
              >
                {section}
              </a>
              {idx < links.length - 1 && (
                <span aria-hidden="true" className="text-slate-600">
                  &middot;
                </span>
              )}
            </span>
          ))}
        </div>

        <p className="mt-6 text-xs text-slate-500">
          &copy; {PROFILE.copyrightYear} {PROFILE.copyrightName}. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}
