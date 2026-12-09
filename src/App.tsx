import { useCallback, useEffect, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { DEFAULT_PORTFOLIO } from './data/defaultPortfolio';
import type { PortfolioData } from './types/portfolio';
import { BootOverlay } from './components/BootOverlay';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Skills } from './components/Skills';
import { ProjectArchive } from './components/ProjectArchive';
import { ExperienceTimeline } from './components/ExperienceTimeline';
import { CertificateGallery } from './components/CertificateGallery';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { ResumeModal } from './components/ResumeModal';
import { AdminDashboard } from './components/AdminDashboard';

export default function App() {
  const [portfolio, setPortfolio] = useState<PortfolioData>(DEFAULT_PORTFOLIO);
  const [route, setRoute] = useState<'portfolio' | 'admin'>(() =>
    typeof window !== 'undefined' && window.location.pathname === '/admin'
      ? 'admin'
      : 'portfolio'
  );
  const [activeSection, setActiveSection] = useState('home');
  const [bootFinished, setBootFinished] = useState(() => {
    if (typeof window === 'undefined') return true;
    return sessionStorage.getItem('rf_boot_seen') === '1';
  });
  const [resumeOpen, setResumeOpen] = useState(false);
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    fetch('/api/portfolio')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PortfolioData | null) => {
        if (data && data.personal && data.hero) {
          setPortfolio(data);
        }
      })
      .catch(() => {
        // Fallback smoothly to DEFAULT_PORTFOLIO
      });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname === '/admin' ? 'admin' : 'portfolio');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateToRoute = useCallback((target: 'portfolio' | 'admin') => {
    const nextPath = target === 'admin' ? '/admin' : '/';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const navigateToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(id);
    }
  }, []);

  useEffect(() => {
    if (route !== 'portfolio') return;
    const ids = ['home', 'about', 'skills', 'projects', 'experience', 'certificates', 'contact'];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [route]);

  const handleBootComplete = useCallback(() => {
    try {
      sessionStorage.setItem('rf_boot_seen', '1');
    } catch {
      // ignore storage failure
    }
    setBootFinished(true);
  }, []);

  if (route === 'admin') {
    return (
      <MotionConfig reducedMotion="user">
        <AdminDashboard
          portfolio={portfolio}
          onPortfolioUpdated={(next) => setPortfolio(next)}
          onExitAdmin={() => navigateToRoute('portfolio')}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        onMouseMove={(e) => {
          if (portfolio.theme.subtleCursorGlow) {
            setPointerPos({ x: e.clientX, y: e.clientY });
          }
        }}
        onMouseLeave={() => setPointerPos(null)}
        className="relative min-h-screen bg-[#101B19] text-[#F0EBDD] retro-grid-bg overflow-x-clip"
      >
        {/* Subtle background layers */}
        <div className="pointer-events-none fixed inset-0 retro-noise opacity-50" aria-hidden="true" />
        {portfolio.theme.showScanlines && (
          <div className="pointer-events-none fixed inset-0 retro-scanlines opacity-20 z-30" aria-hidden="true" />
        )}
        {portfolio.theme.subtleCursorGlow && pointerPos && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-20 hidden lg:block transition-opacity duration-200"
            style={{
              background: `radial-gradient(420px circle at ${pointerPos.x}px ${pointerPos.y}px, rgba(164, 214, 94, 0.055), transparent 70%)`,
            }}
          />
        )}

        {!bootFinished && portfolio.theme.showBootSequence && (
          <BootOverlay
            enabled
            userName={portfolio.personal.fullName}
            onComplete={handleBootComplete}
          />
        )}

        <Navbar
          brandName={portfolio.personal.brandName}
          activeSection={activeSection}
          onDownloadCv={() => setResumeOpen(true)}
          onNavigateSection={navigateToSection}
        />

        <main className="relative z-10">
          <Hero
            portfolio={portfolio}
            onNavigateSection={navigateToSection}
            onDownloadCv={() => setResumeOpen(true)}
            onOpenAdmin={() => navigateToRoute('admin')}
          />

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <About personal={portfolio.personal} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <Skills skills={portfolio.skills} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <ProjectArchive projects={portfolio.projects} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <ExperienceTimeline entries={portfolio.timeline} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <CertificateGallery
              certificates={portfolio.certificates}
              ownerName={portfolio.personal.fullName}
            />
          </motion.div>

          <Contact personal={portfolio.personal} socials={portfolio.socials} />
        </main>

        <Footer
          personal={portfolio.personal}
          socials={portfolio.socials}
          onOpenAdmin={() => navigateToRoute('admin')}
        />

        <ResumeModal
          open={resumeOpen}
          portfolio={portfolio}
          onClose={() => setResumeOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
