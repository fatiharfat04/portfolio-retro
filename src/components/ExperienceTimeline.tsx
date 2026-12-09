import { useState } from 'react';
import type { TimelineEntry } from '../types/portfolio';

interface ExperienceTimelineProps {
  entries: TimelineEntry[];
}

export function ExperienceTimeline({ entries }: ExperienceTimelineProps) {
  const [filter, setFilter] = useState<'All' | 'Experience' | 'Education'>('All');

  const filtered =
    filter === 'All' ? entries : entries.filter((item) => item.type === filter);

  return (
    <section id="experience" className="py-20 sm:py-24 border-b border-[#89948C]/20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="font-mono text-xs text-[#D6B77B] mb-2">04. Development Timeline</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F0EBDD]">
              Experience & Education
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter timeline entries"
            className="inline-flex border border-[#89948C]/25 bg-[#192723] p-1 self-start md:self-auto"
          >
            {(['All', 'Experience', 'Education'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={filter === tab}
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 font-mono text-xs whitespace-nowrap transition-colors ${
                  filter === tab
                    ? 'bg-[#A4D65E] text-[#101B19] font-semibold'
                    : 'text-[#F0EBDD]/75 hover:text-[#F0EBDD]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Chronological Event History Log */}
        {filtered.length === 0 ? (
          <div className="border border-[#89948C]/25 bg-[#192723] p-8 text-center font-mono text-xs text-[#89948C]">
            No timeline entries recorded yet.
          </div>
        ) : (
          <div className="border border-[#89948C]/25 bg-[#192723] divide-y divide-[#89948C]/20">
            {filtered.map((entry, idx) => (
              <article
                key={entry.id}
                className="p-6 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8"
              >
                {/* Timestamp & Log Metadata */}
                <div className="lg:col-span-4 space-y-2 font-mono text-xs">
                  <div>
                    <span className="text-[#89948C] block text-[10px]">TIMESTAMP</span>
                    <span className="text-[#D6B77B] tabular-nums">
                      {entry.startDate} — {entry.endDate}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#89948C] block text-[10px]">EVENT LOG</span>
                    <span className="text-[#A4D65E]">
                      LOG_{String(idx + 1).padStart(3, '0')} · {entry.type.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Position & Description */}
                <div className="lg:col-span-8 space-y-3">
                  <div>
                    <p className="font-mono text-xs text-[#89948C] mb-1">
                      POSITION · {entry.institution}
                    </p>
                    <h3 className="font-display text-xl font-bold text-[#F0EBDD]">
                      {entry.position}
                    </h3>
                  </div>

                  <p className="text-sm sm:text-base text-[#F0EBDD]/85 leading-relaxed">
                    {entry.description}
                  </p>

                  {entry.achievements && entry.achievements.length > 0 && (
                    <ul className="space-y-1.5 pt-2 border-t border-[#89948C]/15">
                      {entry.achievements.map((item, aIdx) => (
                        <li
                          key={aIdx}
                          className="flex items-start gap-2.5 text-sm text-[#D7E6C4]/85"
                        >
                          <span className="font-mono text-xs text-[#A4D65E] mt-0.5">+</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
