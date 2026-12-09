import { ArrowRight, Download } from 'lucide-react';
import type { PortfolioData } from '../types/portfolio';
import { TerminalWindow } from './TerminalWindow';

interface HeroProps {
  portfolio: PortfolioData;
  onNavigateSection: (id: string) => void;
  onDownloadCv: () => void;
  onOpenAdmin: () => void;
}

export function Hero({
  portfolio,
  onNavigateSection,
  onDownloadCv,
  onOpenAdmin,
}: HeroProps) {
  const { personal, hero, projects, skills, certificates, timeline } = portfolio;

  const summaryStrip = [
    { label: 'Archived Builds', value: String(projects.length).padStart(2, '0') },
    { label: 'Indexed Skills', value: String(skills.length).padStart(2, '0') },
    { label: 'Timeline Entries', value: String(timeline.length).padStart(2, '0') },
    { label: 'Verified Credentials', value: String(certificates.length).padStart(2, '0') },
  ];

  return (
    <section id="home" className="relative pt-10 pb-16 sm:pt-14 sm:pb-24 border-b border-[#89948C]/20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: System Init + Editorial Headline */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-7">
            <div className="space-y-6">
              {/* System Initialization Readout */}
              <div className="border border-[#89948C]/30 bg-[#192723]/90 p-4 font-mono text-xs leading-relaxed">
                <div className="flex items-center gap-2 text-[#A4D65E] mb-2">
                  <span className="inline-block w-2 h-2 bg-[#A4D65E]" aria-hidden="true" />
                  <span className="font-semibold tracking-wider">SYSTEM ONLINE</span>
                </div>
                <div className="grid grid-cols-1 gap-1 text-[#D7E6C4]">
                  <p>
                    <span className="text-[#89948C]">USER:</span> {personal.fullName}
                  </p>
                  <p>
                    <span className="text-[#89948C]">ROLE:</span> {personal.role}
                  </p>
                  <p>
                    <span className="text-[#89948C]">STATUS:</span>{' '}
                    <span className="text-[#D6B77B]">{personal.status}</span>
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <p className="font-mono text-xs text-[#D6B77B] tracking-wide">
                  {hero.subheadline}
                </p>
                <h1
                  className="font-display font-bold tracking-tight text-[#F0EBDD] leading-[1.06]"
                  style={{
                    fontSize: 'clamp(2.25rem, 4.1vw, 3.6rem)',
                    textWrap: 'balance',
                  }}
                >
                  {hero.headline}
                </h1>
                <p className="text-base sm:text-lg text-[#F0EBDD]/80 leading-relaxed max-w-xl">
                  {hero.intro}
                </p>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigateSection('projects')}
                className="inline-flex items-center gap-2 bg-[#A4D65E] px-5 py-3 font-mono text-xs font-semibold text-[#101B19] hover:bg-[#D7E6C4] transition-colors whitespace-nowrap shrink-0"
              >
                <span>{hero.primaryCtaLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigateSection('contact')}
                className="inline-flex items-center gap-2 border border-[#89948C]/40 bg-[#192723] px-5 py-3 font-mono text-xs font-medium text-[#F0EBDD] hover:border-[#A4D65E] hover:text-[#A4D65E] transition-colors whitespace-nowrap shrink-0"
              >
                <span>{hero.secondaryCtaLabel}</span>
              </button>

              <button
                type="button"
                onClick={onDownloadCv}
                className="inline-flex items-center gap-2 px-3 py-3 font-mono text-xs text-[#D6B77B] hover:text-[#F0EBDD] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download Resume</span>
              </button>
            </div>
          </div>

          {/* Right Column: Interactive Workstation / Terminal */}
          <div className="lg:col-span-6">
            <TerminalWindow
              portfolio={portfolio}
              onNavigateSection={onNavigateSection}
              onOpenAdmin={onOpenAdmin}
            />
          </div>
        </div>

        {/* Full-Width Archive Metrics Strip */}
        <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 border border-[#89948C]/25 bg-[#192723]/70 divide-y lg:divide-y-0 lg:divide-x divide-[#89948C]/25">
          {summaryStrip.map((item) => (
            <div key={item.label} className="px-5 py-4 flex items-baseline justify-between gap-4">
              <span className="font-mono text-xs text-[#89948C]">{item.label}</span>
              <span className="font-display text-2xl font-bold text-[#F0EBDD] tabular-nums">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
