import type { BlueprintType } from '../types/portfolio';

interface ProjectBlueprintVisualProps {
  type: BlueprintType;
  code: string;
  title: string;
}

export function ProjectBlueprintVisual({ type, code, title }: ProjectBlueprintVisualProps) {
  return (
    <div
      aria-label={`${title} technical schematic`}
      className="relative w-full h-full bg-[#101B19] flex flex-col justify-between p-4 select-none overflow-hidden"
    >
      <div className="flex items-center justify-between font-mono text-[10px] text-[#89948C]">
        <span>ARCHITECTURE SCHEMATIC</span>
        <span className="text-[#D6B77B]">{code}</span>
      </div>

      <div className="my-auto flex items-center justify-center py-2">
        {type === 'terminal' && (
          <svg viewBox="0 0 260 110" className="w-full max-w-[240px] h-auto" aria-hidden="true">
            <rect x="8" y="8" width="244" height="94" fill="#192723" stroke="#89948C" strokeOpacity="0.45" />
            <line x1="8" y1="26" x2="252" y2="26" stroke="#89948C" strokeOpacity="0.3" />
            <rect x="18" y="14" width="6" height="6" fill="#A4D65E" />
            <rect x="20" y="38" width="90" height="6" fill="#D7E6C4" fillOpacity="0.85" />
            <rect x="20" y="52" width="160" height="5" fill="#89948C" fillOpacity="0.5" />
            <rect x="20" y="64" width="130" height="5" fill="#89948C" fillOpacity="0.4" />
            <rect x="20" y="78" width="54" height="8" fill="#A4D65E" fillOpacity="0.85" />
          </svg>
        )}

        {type === 'telemetry' && (
          <svg viewBox="0 0 260 110" className="w-full max-w-[240px] h-auto" aria-hidden="true">
            <line x1="16" y1="92" x2="244" y2="92" stroke="#89948C" strokeOpacity="0.4" />
            <line x1="16" y1="20" x2="16" y2="92" stroke="#89948C" strokeOpacity="0.4" />
            <rect x="30" y="30" width="62" height="10" fill="#A4D65E" />
            <rect x="74" y="46" width="84" height="10" fill="#D6B77B" />
            <rect x="128" y="62" width="76" height="10" fill="#D7E6C4" />
            <rect x="172" y="78" width="54" height="8" fill="#244C3B" stroke="#A4D65E" />
          </svg>
        )}

        {type === 'grid' && (
          <svg viewBox="0 0 260 110" className="w-full max-w-[240px] h-auto" aria-hidden="true">
            <rect x="14" y="12" width="72" height="86" fill="#192723" stroke="#89948C" strokeOpacity="0.4" />
            <rect x="94" y="12" width="72" height="40" fill="#244C3B" stroke="#A4D65E" strokeOpacity="0.7" />
            <rect x="94" y="58" width="152" height="40" fill="#192723" stroke="#D6B77B" strokeOpacity="0.6" />
            <rect x="174" y="12" width="72" height="40" fill="#192723" stroke="#89948C" strokeOpacity="0.4" />
          </svg>
        )}

        {type === 'pipeline' && (
          <svg viewBox="0 0 260 110" className="w-full max-w-[240px] h-auto" aria-hidden="true">
            <rect x="12" y="38" width="56" height="34" fill="#192723" stroke="#A4D65E" />
            <line x1="68" y1="55" x2="102" y2="55" stroke="#D6B77B" strokeWidth="1.5" />
            <rect x="102" y="38" width="56" height="34" fill="#244C3B" stroke="#D7E6C4" />
            <line x1="158" y1="55" x2="192" y2="55" stroke="#D6B77B" strokeWidth="1.5" />
            <rect x="192" y="38" width="56" height="34" fill="#192723" stroke="#A4D65E" />
          </svg>
        )}

        {type === 'shader' && (
          <svg viewBox="0 0 260 110" className="w-full max-w-[240px] h-auto" aria-hidden="true">
            <path
              d="M14 55 Q 44 12, 74 55 T 134 55 T 194 55 T 246 55"
              fill="none"
              stroke="#A4D65E"
              strokeWidth="2"
            />
            <path
              d="M14 55 Q 44 88, 74 55 T 134 55 T 194 55 T 246 55"
              fill="none"
              stroke="#D6B77B"
              strokeWidth="1.5"
              strokeOpacity="0.7"
            />
            <line x1="14" y1="55" x2="246" y2="55" stroke="#89948C" strokeOpacity="0.3" />
          </svg>
        )}
      </div>

      <div className="flex items-center justify-between font-mono text-[10px] text-[#89948C]">
        <span className="truncate">{title}</span>
        <span>VECTOR VIEW</span>
      </div>
    </div>
  );
}
