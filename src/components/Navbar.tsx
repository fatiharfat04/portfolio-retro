import { useState } from 'react';
import { Download, Menu, X } from 'lucide-react';

interface NavbarProps {
  brandName: string;
  activeSection: string;
  onDownloadCv: () => void;
  onNavigateSection: (id: string) => void;
}

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({
  brandName,
  activeSection,
  onDownloadCv,
  onNavigateSection,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#89948C]/20 bg-[#101B19]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8 h-16">
        {/* Zone 1: Brand Title */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home');
          }}
          className="flex items-center gap-2.5 font-display text-base sm:text-lg font-bold tracking-tight text-[#F0EBDD] whitespace-nowrap shrink-0"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect x="1" y="1" width="16" height="16" stroke="#A4D65E" strokeWidth="1.5" />
            <rect x="4" y="4" width="4" height="4" fill="#A4D65E" />
            <rect x="10" y="10" width="4" height="4" fill="#D6B77B" />
          </svg>
          <span>{brandName}</span>
        </a>

        {/* Zone 2: Navigation Links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                className={`font-mono text-xs tracking-wide whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  isActive
                    ? 'border-[#A4D65E] text-[#A4D65E]'
                    : 'border-transparent text-[#F0EBDD]/80 hover:text-[#F0EBDD] hover:border-[#89948C]/50'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action + Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onDownloadCv}
            className="hidden sm:inline-flex items-center gap-2 border border-[#A4D65E] bg-[#A4D65E]/10 px-4 py-2 font-mono text-xs font-medium text-[#A4D65E] hover:bg-[#A4D65E] hover:text-[#101B19] transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download CV</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 border border-[#89948C]/30 text-[#F0EBDD] hover:border-[#A4D65E] hover:text-[#A4D65E] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#89948C]/20 bg-[#101B19] px-4 py-4">
          <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.id);
                  }}
                  className={`px-3 py-3 font-mono text-xs border transition-colors ${
                    isActive
                      ? 'border-[#A4D65E] bg-[#A4D65E]/10 text-[#A4D65E]'
                      : 'border-[#89948C]/20 text-[#F0EBDD]/85 hover:border-[#89948C]/50'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onDownloadCv();
            }}
            className="mt-3 w-full inline-flex items-center justify-center gap-2 border border-[#A4D65E] bg-[#A4D65E] px-4 py-3 font-mono text-xs font-semibold text-[#101B19]"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download CV</span>
          </button>
        </div>
      )}
    </header>
  );
}
