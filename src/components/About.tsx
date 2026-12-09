import { useEffect, useState } from 'react';
import { User } from 'lucide-react';
import type { PersonalInfo } from '../types/portfolio';

interface AboutProps {
  personal: PersonalInfo;
}

export function About({ personal }: AboutProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [hardwareFailed, setHardwareFailed] = useState(false);

  useEffect(() => {
    setAvatarFailed(false);
  }, [personal.avatarImage]);

  useEffect(() => {
    setHardwareFailed(false);
  }, [personal.hardwareImage]);

  const systemRows = [
    { label: 'NAME', value: personal.fullName },
    { label: 'ROLE', value: personal.role },
    { label: 'LOCATION', value: personal.location },
    { label: 'FOCUS', value: personal.focus },
    { label: 'STATUS', value: personal.status },
  ];

  return (
    <section id="about" className="py-20 sm:py-24 border-b border-[#89948C]/20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="font-mono text-xs text-[#D6B77B] mb-2">01. User Profile</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F0EBDD]">
              About Me
            </h2>
          </div>
          <p className="font-mono text-xs text-[#89948C] max-w-md">
            {personal.tagline}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Portrait + System Information Card */}
          <div className="lg:col-span-5 space-y-6">
            <div className="border border-[#89948C]/30 bg-[#192723]">
              <div className="flex items-center justify-between border-b border-[#89948C]/20 px-4 py-2.5 bg-[#101B19]">
                <span className="font-mono text-xs text-[#D7E6C4]">USER_DOSSIER</span>
                <span className="font-mono text-[11px] text-[#89948C]">ID // 001</span>
              </div>

              <div className="aspect-square w-full bg-[#101B19] overflow-hidden border-b border-[#89948C]/20">
                {!avatarFailed && personal.avatarImage ? (
                  <img
                    src={personal.avatarImage}
                    alt={`${personal.fullName} profile portrait`}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-[#192723] text-[#89948C]">
                    <User className="w-12 h-12 mb-2 text-[#A4D65E]" />
                    <span className="font-mono text-xs">{personal.fullName}</span>
                  </div>
                )}
              </div>

              <div className="divide-y divide-[#89948C]/20">
                {systemRows.map((row) => (
                  <div
                    key={row.label}
                    className="px-4 py-3 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 font-mono text-xs"
                  >
                    <span className="text-[#89948C] shrink-0">{row.label}:</span>
                    <span
                      className={`sm:text-right ${
                        row.label === 'STATUS' ? 'text-[#A4D65E]' : 'text-[#F0EBDD]'
                      }`}
                    >
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Bio, Personal Statement, Education, Interests */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <h3 className="font-display text-2xl font-bold text-[#F0EBDD]">
                {personal.fullName} — Engineering through curiosity and craft.
              </h3>
              <p className="text-base text-[#F0EBDD]/85 leading-relaxed">
                {personal.shortBio}
              </p>
              <p className="text-base text-[#D7E6C4]/80 leading-relaxed">
                {personal.statement}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-b border-[#89948C]/20 py-6">
              <div>
                <p className="font-mono text-xs text-[#D6B77B] mb-1.5">EDUCATION</p>
                <p className="text-sm text-[#F0EBDD] leading-relaxed">
                  {personal.educationSummary}
                </p>
              </div>
              <div>
                <p className="font-mono text-xs text-[#D6B77B] mb-1.5">AVAILABILITY</p>
                <p className="text-sm text-[#F0EBDD] leading-relaxed">
                  {personal.availability}
                </p>
              </div>
            </div>

            {/* Interests as clean unboxed typographic list */}
            <div>
              <p className="font-mono text-xs text-[#89948C] mb-3">CURRENT INTERESTS & EXPLORATIONS</p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-[#D7E6C4]">
                {personal.interests.map((interest, idx) => (
                  <span key={interest} className="inline-flex items-center gap-3">
                    <span>{interest}</span>
                    {idx < personal.interests.length - 1 && (
                      <span className="text-[#89948C]" aria-hidden="true">
                        /
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>

            {/* Subtle Hardware Detail Visual */}
            <div className="border border-[#89948C]/25 bg-[#192723] grid grid-cols-1 sm:grid-cols-12 overflow-hidden">
              <div className="sm:col-span-5 aspect-[4/3] sm:aspect-auto bg-[#101B19]">
                {!hardwareFailed && personal.hardwareImage ? (
                  <img
                    src={personal.hardwareImage}
                    alt="Retro-futuristic mechanical keyboard and dial"
                    referrerPolicy="no-referrer"
                    onError={() => setHardwareFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full min-h-[140px] bg-gradient-to-br from-[#244C3B] to-[#101B19]" />
                )}
              </div>
              <div className="sm:col-span-7 p-5 flex flex-col justify-center space-y-2">
                <p className="font-mono text-xs text-[#A4D65E]">DESIGN PRINCIPLE</p>
                <p className="text-sm text-[#F0EBDD]/90 leading-relaxed">
                  Interfaces should feel tactile, transparent, and respectful of user attention—combining the precision of hardware instruments with modern web responsiveness.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
