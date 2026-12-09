import { useEffect, useRef, useState } from 'react';
import { Monitor, Terminal as TerminalIcon, User } from 'lucide-react';
import type { PortfolioData } from '../types/portfolio';

interface TerminalWindowProps {
  portfolio: PortfolioData;
  onNavigateSection: (id: string) => void;
  onOpenAdmin: () => void;
}

type PanelMode = 'workstation' | 'shell' | 'profile';

interface ShellEntry {
  id: number;
  command?: string;
  output: string[];
  tone?: 'default' | 'accent' | 'amber';
}

export function TerminalWindow({
  portfolio,
  onNavigateSection,
  onOpenAdmin,
}: TerminalWindowProps) {
  const [mode, setMode] = useState<PanelMode>('workstation');
  const [typedGreeting, setTypedGreeting] = useState('');
  const [inputVal, setInputVal] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [avatarImgFailed, setAvatarImgFailed] = useState(false);
  const [history, setHistory] = useState<ShellEntry[]>([
    {
      id: 1,
      output: [
        `Connected to ${portfolio.personal.brandName} interactive shell.`,
        'Type "help" for available commands (projects, skills, whoami, contact, admin).',
      ],
      tone: 'default',
    },
  ]);

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const greetingTarget = `init --user "${portfolio.personal.fullName}" --mode portfolio`;

  useEffect(() => {
    setHeroImgFailed(false);
  }, [portfolio.personal.heroImage]);

  useEffect(() => {
    setAvatarImgFailed(false);
  }, [portfolio.personal.avatarImage]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setTypedGreeting(greetingTarget);
      return;
    }

    let index = 0;
    const interval = setInterval(() => {
      index += 1;
      setTypedGreeting(greetingTarget.slice(0, index));
      if (index >= greetingTarget.length) {
        clearInterval(interval);
      }
    }, 28);

    return () => clearInterval(interval);
  }, [greetingTarget]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, mode]);

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const cmd = trimmed.toLowerCase();
    const nextId = Date.now() + Math.random();

    if (cmd === 'clear') {
      setHistory([]);
      return;
    }

    let output: string[] = [];
    let tone: ShellEntry['tone'] = 'default';

    switch (cmd) {
      case 'help':
        output = [
          'Available commands:',
          '  whoami      Display operator profile & focus',
          '  projects    List archived builds and jump to Projects',
          '  skills      Summarize technical inventory',
          '  contact     Open contact channels',
          '  admin       Navigate to /admin CMS console',
          '  clear       Clear terminal buffer',
        ];
        tone = 'amber';
        break;
      case 'whoami':
        output = [
          `NAME:     ${portfolio.personal.fullName}`,
          `ROLE:     ${portfolio.personal.role}`,
          `LOCATION: ${portfolio.personal.location}`,
          `FOCUS:    ${portfolio.personal.focus}`,
          `STATUS:   ${portfolio.personal.status}`,
        ];
        tone = 'accent';
        break;
      case 'projects':
        output = [
          ...portfolio.projects.slice(0, 5).map((p) => `${p.code}  ${p.title} [${p.status}]`),
          'Scrolling to Project Archive...',
        ];
        tone = 'accent';
        setTimeout(() => onNavigateSection('projects'), 250);
        break;
      case 'skills':
        output = [
          `Indexed ${portfolio.skills.length} technical modules across 6 categories.`,
          'Scrolling to Skills...',
        ];
        setTimeout(() => onNavigateSection('skills'), 250);
        break;
      case 'contact':
        output = [
          `Email: ${portfolio.personal.email}`,
          'Scrolling to Contact section...',
        ];
        tone = 'accent';
        setTimeout(() => onNavigateSection('contact'), 250);
        break;
      case 'admin':
        output = ['Opening protected /admin console...'];
        tone = 'amber';
        setTimeout(() => onOpenAdmin(), 200);
        break;
      default:
        output = [`Command not found: "${trimmed}". Type "help" for valid commands.`];
        tone = 'default';
    }

    setHistory((prev) => [...prev, { id: nextId, command: trimmed, output, tone }]);
  };

  return (
    <div className="flex flex-col h-full border border-[#89948C]/30 bg-[#192723]">
      {/* Window Title Bar */}
      <div className="flex items-center justify-between gap-3 border-b border-[#89948C]/25 bg-[#101B19] px-4 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2.5 h-2.5 bg-[#A4D65E] shrink-0" aria-hidden="true" />
          <span className="font-mono text-xs text-[#F0EBDD] truncate">
            WORKSTATION_DISPLAY
          </span>
        </div>

        {/* Mode Switcher */}
        <div
          role="tablist"
          aria-label="Hero display mode"
          className="flex items-center border border-[#89948C]/25 bg-[#192723]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'workstation'}
            onClick={() => setMode('workstation')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[11px] whitespace-nowrap transition-colors ${
              mode === 'workstation'
                ? 'bg-[#244C3B] text-[#A4D65E]'
                : 'text-[#89948C] hover:text-[#F0EBDD]'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Rig</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'shell'}
            onClick={() => {
              setMode('shell');
              setTimeout(() => inputRef.current?.focus(), 50);
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[11px] whitespace-nowrap transition-colors border-l border-[#89948C]/25 ${
              mode === 'shell'
                ? 'bg-[#244C3B] text-[#A4D65E]'
                : 'text-[#89948C] hover:text-[#F0EBDD]'
            }`}
          >
            <TerminalIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Shell</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'profile'}
            onClick={() => setMode('profile')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[11px] whitespace-nowrap transition-colors border-l border-[#89948C]/25 ${
              mode === 'profile'
                ? 'bg-[#244C3B] text-[#A4D65E]'
                : 'text-[#89948C] hover:text-[#F0EBDD]'
            }`}
          >
            <User className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Profile</span>
          </button>
        </div>
      </div>

      {/* Main Content Body */}
      <div className="flex-1 flex flex-col justify-between min-h-[340px] lg:min-h-[420px]">
        {mode === 'workstation' && (
          <div className="relative flex-1 flex flex-col">
            <div className="relative flex-1 min-h-[260px] bg-[#101B19] overflow-hidden">
              {!heroImgFailed && portfolio.personal.heroImage ? (
                <img
                  src={portfolio.personal.heroImage}
                  alt="Retro-futuristic developer workstation with CRT monitor and warm desk lamp"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full min-h-[260px] bg-gradient-to-br from-[#244C3B] to-[#101B19] flex flex-col items-center justify-center p-6 text-center">
                  <Monitor className="w-10 h-10 text-[#A4D65E] mb-3" />
                  <p className="font-mono text-xs text-[#F0EBDD]">
                    {portfolio.personal.brandName} WORKSTATION
                  </p>
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101B19]/85 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-4 font-mono text-xs text-[#F0EBDD]">
                <span>{portfolio.personal.location}</span>
                <button
                  type="button"
                  onClick={() => {
                    setMode('shell');
                    setTimeout(() => inputRef.current?.focus(), 50);
                  }}
                  className="text-[#A4D65E] hover:underline underline-offset-4 whitespace-nowrap"
                >
                  Open Interactive Shell →
                </button>
              </div>
            </div>
          </div>
        )}

        {mode === 'shell' && (
          <div
            onClick={() => inputRef.current?.focus()}
            className="flex-1 flex flex-col bg-[#101B19] p-4 font-mono text-xs sm:text-[13px] cursor-text"
          >
            <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-3 max-h-[300px] pr-1">
              <div className="text-[#D6B77B]">
                <span>$ {typedGreeting}</span>
                <span className="inline-block w-2 h-4 ml-1 align-middle bg-[#A4D65E] animate-pulse" />
              </div>

              {history.map((entry) => (
                <div key={entry.id} className="space-y-1">
                  {entry.command && (
                    <div className="text-[#F0EBDD]">
                      <span className="text-[#A4D65E]">guest@retrofuture:~$</span> {entry.command}
                    </div>
                  )}
                  <div
                    className={`space-y-0.5 pl-2 border-l border-[#89948C]/30 ${
                      entry.tone === 'accent'
                        ? 'text-[#D7E6C4]'
                        : entry.tone === 'amber'
                        ? 'text-[#D6B77B]'
                        : 'text-[#89948C]'
                    }`}
                  >
                    {entry.output.map((line, idx) => (
                      <p key={idx} className="whitespace-pre-wrap break-words">
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                runCommand(inputVal);
                setInputVal('');
              }}
              className="mt-3 flex items-center gap-2 border-t border-[#89948C]/25 pt-3"
            >
              <label htmlFor="hero-shell-input" className="text-[#A4D65E] shrink-0">
                $
              </label>
              <input
                ref={inputRef}
                id="hero-shell-input"
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder='Type "help", "whoami", or "projects"...'
                autoComplete="off"
                className="w-full bg-transparent text-[#F0EBDD] placeholder-[#89948C] focus:outline-none"
              />
            </form>
          </div>
        )}

        {mode === 'profile' && (
          <div className="flex-1 flex flex-col justify-between p-5 bg-[#101B19]">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="w-24 h-24 shrink-0 border border-[#89948C]/30 bg-[#192723] overflow-hidden">
                {!avatarImgFailed && portfolio.personal.avatarImage ? (
                  <img
                    src={portfolio.personal.avatarImage}
                    alt={`${portfolio.personal.fullName} portrait`}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-display text-2xl font-bold text-[#A4D65E]">
                    {portfolio.personal.fullName.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="space-y-1">
                <p className="font-display text-xl font-bold text-[#F0EBDD]">
                  {portfolio.personal.fullName}
                </p>
                <p className="font-mono text-xs text-[#D6B77B]">{portfolio.personal.role}</p>
                <p className="text-sm text-[#D7E6C4]/90">{portfolio.personal.educationSummary}</p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-2 border-t border-[#89948C]/20 pt-4 font-mono text-xs">
              <div className="flex justify-between gap-4">
                <span className="text-[#89948C]">LOCATION</span>
                <span className="text-[#F0EBDD] text-right">{portfolio.personal.location}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#89948C]">CURRENT FOCUS</span>
                <span className="text-[#F0EBDD] text-right">{portfolio.personal.focus}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#89948C]">AVAILABILITY</span>
                <span className="text-[#A4D65E] text-right">{portfolio.personal.availability}</span>
              </div>
            </div>

            <p className="mt-4 text-xs text-[#89948C]">
              Portrait and profile fields can be customized anytime in the /admin console.
            </p>
          </div>
        )}

        {/* Shared Bottom Readout Strip */}
        <div className="border-t border-[#89948C]/25 bg-[#192723] px-4 py-2.5 flex items-center justify-between gap-4 font-mono text-[11px] text-[#89948C]">
          <span className="truncate">{typedGreeting || greetingTarget}</span>
          <span className="text-[#D6B77B] shrink-0">OS // 96.4</span>
        </div>
      </div>
    </div>
  );
}
