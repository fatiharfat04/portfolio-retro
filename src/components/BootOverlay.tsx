import { useEffect, useState } from 'react';

interface BootOverlayProps {
  enabled: boolean;
  userName: string;
  onComplete: () => void;
}

const BOOT_LINES = [
  'BIOS CHECK .................. OK',
  'MOUNTING ARCHIVE VOLUMES .... OK',
  'LOADING PHOSPHOR PALETTE .... OK',
  'INITIALIZING PORTFOLIO OS ... READY',
];

export function BootOverlay({ enabled, userName, onComplete }: BootOverlayProps) {
  const [visibleLines, setVisibleLines] = useState(1);
  const [progress, setProgress] = useState(18);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!enabled) {
      onComplete();
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      onComplete();
      return;
    }

    const t1 = setTimeout(() => {
      setVisibleLines(2);
      setProgress(45);
    }, 220);
    const t2 = setTimeout(() => {
      setVisibleLines(3);
      setProgress(76);
    }, 460);
    const t3 = setTimeout(() => {
      setVisibleLines(4);
      setProgress(100);
    }, 720);
    const t4 = setTimeout(() => {
      setExiting(true);
    }, 980);
    const t5 = setTimeout(() => {
      onComplete();
    }, 1220);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
    };
  }, [enabled, onComplete]);

  if (!enabled) return null;

  return (
    <div
      role="dialog"
      aria-label="System initialization"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#101B19] px-6 transition-opacity duration-200 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="w-full max-w-lg border border-[#89948C]/30 bg-[#192723] p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-[#89948C]/20 pb-3 mb-5">
          <span className="font-mono text-xs tracking-wider text-[#D6B77B]">
            RETRO//FUTURE BOOTLOADER
          </span>
          <button
            type="button"
            onClick={onComplete}
            className="font-mono text-xs text-[#F0EBDD]/80 hover:text-[#A4D65E] underline underline-offset-4 transition-colors"
          >
            Skip boot
          </button>
        </div>

        <div className="space-y-2 font-mono text-xs sm:text-sm text-[#D7E6C4] min-h-[104px]">
          {BOOT_LINES.slice(0, visibleLines).map((line, index) => (
            <p key={line} className={index === visibleLines - 1 ? 'text-[#A4D65E]' : ''}>
              &gt; {line}
            </p>
          ))}
          <p className="text-[#89948C] pt-1">&gt; OPERATOR: {userName}</p>
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between font-mono text-xs text-[#89948C] mb-2 tabular-nums">
            <span>SYSTEM INIT</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 w-full bg-[#101B19] border border-[#89948C]/25 overflow-hidden">
            <div
              className="h-full bg-[#A4D65E] transition-all duration-200 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
