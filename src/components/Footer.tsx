import type { PersonalInfo, SocialLink } from '../types/portfolio';

interface FooterProps {
  personal: PersonalInfo;
  socials: SocialLink[];
  onOpenAdmin: () => void;
}

export function Footer({ personal, socials, onOpenAdmin }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#89948C]/25 bg-[#101B19]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#89948C]/15 pb-6">
          <div className="space-y-1">
            <p className="font-mono text-xs text-[#D6B77B]">
              END OF SESSION — SEE YOU IN THE NEXT BUILD.
            </p>
            <p className="text-sm text-[#F0EBDD]/80">
              {personal.fullName} · {personal.brandName}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            {socials.map((soc) => (
              <a
                key={soc.id}
                href={soc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs text-[#89948C] hover:text-[#A4D65E] transition-colors"
              >
                {soc.platform}
              </a>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono text-xs text-[#89948C]">
          <p className="tabular-nums">
            &copy; {year} {personal.fullName}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-[#D7E6C4]/80">{personal.status}</span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="hidden text-[#89948C] hover:text-[#A4D65E] underline underline-offset-4 transition-colors"
            >
              Admin Console
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
