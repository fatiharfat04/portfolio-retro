import { useEffect } from 'react';
import { ExternalLink, Printer, X } from 'lucide-react';
import type { PortfolioData } from '../types/portfolio';

interface ResumeModalProps {
  open: boolean;
  portfolio: PortfolioData;
  onClose: () => void;
}

export function ResumeModal({ open, portfolio, onClose }: ResumeModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const { personal, skills, projects, timeline, certificates } = portfolio;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Curriculum Vitae preview"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101B19]/85 backdrop-blur-sm p-4 sm:p-6 overflow-y-auto print:static print:bg-white print:p-0"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl border border-[#89948C]/40 bg-[#192723] max-h-[90vh] flex flex-col print:max-h-none print:border-0 print:bg-white print:text-black"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#89948C]/25 bg-[#101B19] px-5 py-3.5 print:hidden">
          <span className="font-mono text-xs text-[#D6B77B]">
            CV // {personal.fullName.toUpperCase()}
          </span>
          <div className="flex items-center gap-2">
            {personal.resumeUrl && (
              <a
                href={personal.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-[#89948C]/35 px-3 py-1.5 font-mono text-xs text-[#D7E6C4] hover:border-[#A4D65E]"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>External PDF</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 bg-[#A4D65E] px-3 py-1.5 font-mono text-xs font-semibold text-[#101B19] hover:bg-[#D7E6C4]"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close CV preview"
              className="inline-flex items-center justify-center w-9 h-9 border border-[#89948C]/30 text-[#F0EBDD] hover:border-[#A4D65E]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-[#F0EBDD] print:text-black">
          <div className="border-b border-[#89948C]/25 pb-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold">{personal.fullName}</h2>
            <p className="font-mono text-xs text-[#A4D65E] print:text-black mt-1">
              {personal.role} · {personal.location} · {personal.email}
            </p>
            <p className="text-sm text-[#F0EBDD]/85 print:text-black/80 mt-3 leading-relaxed">
              {personal.shortBio}
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-mono text-xs text-[#D6B77B] print:text-black">
              EXPERIENCE &amp; EDUCATION
            </h3>
            {timeline.map((item) => (
              <div key={item.id} className="space-y-1">
                <div className="flex flex-wrap justify-between gap-2">
                  <strong className="text-sm font-semibold">
                    {item.position} — {item.institution}
                  </strong>
                  <span className="font-mono text-xs text-[#89948C] tabular-nums">
                    {item.startDate} – {item.endDate}
                  </span>
                </div>
                <p className="text-xs text-[#F0EBDD]/80 print:text-black/80">{item.description}</p>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <h3 className="font-mono text-xs text-[#D6B77B] print:text-black">
              SELECTED PROJECTS
            </h3>
            {projects.slice(0, 4).map((proj) => (
              <div key={proj.id} className="text-xs space-y-0.5">
                <p className="font-semibold">
                  {proj.title} ({proj.year}) — {proj.techStack.join(', ')}
                </p>
                <p className="text-[#F0EBDD]/80 print:text-black/80">{proj.shortDescription}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-[#89948C]/25 pt-4">
            <div>
              <h3 className="font-mono text-xs text-[#D6B77B] print:text-black mb-1.5">
                TECHNICAL SKILLS
              </h3>
              <p className="text-xs text-[#F0EBDD]/85 print:text-black/80 leading-relaxed">
                {skills.map((s) => s.name).join(' · ')}
              </p>
            </div>
            <div>
              <h3 className="font-mono text-xs text-[#D6B77B] print:text-black mb-1.5">
                CREDENTIALS
              </h3>
              <ul className="text-xs space-y-1 text-[#F0EBDD]/85 print:text-black/80">
                {certificates.map((c) => (
                  <li key={c.id}>
                    {c.title} ({c.issuer}, {c.issueDate})
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
