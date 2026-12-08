import { useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { BackToTop } from './components/BackToTop';
import { CatalogueModal } from './components/CatalogueModal';
import { CertificationsSection } from './components/CertificationsSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ProjectsSection } from './components/ProjectsSection';
import { ResumeModal } from './components/ResumeModal';
import { ResumeSection } from './components/ResumeSection';
import { SkillsSection } from './components/SkillsSection';
import { StarfieldBackground } from './components/StarfieldBackground';
import { NAV_ITEMS } from './data/portfolioData';

export function App() {
  const [activeSection, setActiveSection] = useState<string>('home');
  const [catalogueOpen, setCatalogueOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);

  useEffect(() => {
    const sectionIds = NAV_ITEMS.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.25, 0.5],
      },
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative min-h-screen bg-[#010205] text-slate-100">
      <StarfieldBackground />
      <Navbar activeSection={activeSection} />

      <main className="relative z-10">
        <HeroSection
          onOpenCatalogue={() => setCatalogueOpen(true)}
          onOpenResume={() => setResumeOpen(true)}
        />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection onOpenCatalogue={() => setCatalogueOpen(true)} />
        <CertificationsSection />
        <ResumeSection onOpenResume={() => setResumeOpen(true)} />
        <ContactSection />
      </main>

      <Footer />
      <BackToTop />

      <CatalogueModal isOpen={catalogueOpen} onClose={() => setCatalogueOpen(false)} />
      <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}

export default App;
