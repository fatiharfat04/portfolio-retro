import { useState } from 'react';
import {
  Binary,
  Code2,
  Container,
  Cpu,
  Database,
  GitBranch,
  Grid,
  HardDrive,
  Layout,
  Network,
  Palette,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react';
import type { SkillCategory, SkillItem } from '../types/portfolio';

interface SkillsProps {
  skills: SkillItem[];
}

const CATEGORIES: Array<'All' | SkillCategory> = [
  'All',
  'Programming Languages',
  'Frontend Development',
  'Backend Development',
  'Database',
  'Tools & Technologies',
  'DevOps & Infrastructure',
];

function renderSkillIcon(iconName: string) {
  const props = { className: 'w-4 h-4 text-[#A4D65E] shrink-0', 'aria-hidden': true as const };
  switch (iconName) {
    case 'Code2':
      return <Code2 {...props} />;
    case 'Terminal':
      return <Terminal {...props} />;
    case 'Cpu':
      return <Cpu {...props} />;
    case 'Binary':
      return <Binary {...props} />;
    case 'Layout':
      return <Layout {...props} />;
    case 'Palette':
      return <Palette {...props} />;
    case 'Sparkles':
      return <Sparkles {...props} />;
    case 'Server':
      return <Server {...props} />;
    case 'Network':
      return <Network {...props} />;
    case 'Database':
      return <Database {...props} />;
    case 'HardDrive':
      return <HardDrive {...props} />;
    case 'GitBranch':
      return <GitBranch {...props} />;
    case 'Grid':
      return <Grid {...props} />;
    case 'Container':
      return <Container {...props} />;
    case 'ShieldCheck':
      return <ShieldCheck {...props} />;
    default:
      return <Wrench {...props} />;
  }
}

export function Skills({ skills }: SkillsProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkillCategory>('All');

  const filtered =
    selectedCategory === 'All'
      ? skills
      : skills.filter((s) => s.category === selectedCategory);

  return (
    <section id="skills" className="py-20 sm:py-24 border-b border-[#89948C]/20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="font-mono text-xs text-[#D6B77B] mb-2">02. Technical Arsenal</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F0EBDD]">
              Technology Inventory
            </h2>
          </div>
          <p className="font-mono text-xs text-[#89948C] tabular-nums">
            Showing {filtered.length} of {skills.length} modules
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter skills by category"
          className="flex flex-wrap gap-1.5 mb-8 border border-[#89948C]/25 bg-[#192723] p-1.5"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`px-3 py-2 font-mono text-xs whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#A4D65E] text-[#101B19] font-semibold'
                    : 'text-[#F0EBDD]/75 hover:text-[#F0EBDD] hover:bg-[#244C3B]/40'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Skills Grid */}
        {filtered.length === 0 ? (
          <div className="border border-[#89948C]/25 bg-[#192723] p-8 text-center font-mono text-xs text-[#89948C]">
            No skills indexed under {selectedCategory}. Add entries in /admin.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((skill) => (
              <div
                key={skill.id}
                className="group border border-[#89948C]/25 bg-[#192723] p-5 hover:border-[#A4D65E]/70 transition-colors flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="p-2 border border-[#89948C]/25 bg-[#101B19] group-hover:border-[#A4D65E]/50 transition-colors">
                        {renderSkillIcon(skill.icon)}
                      </span>
                      <h3 className="font-display text-lg font-bold text-[#F0EBDD]">
                        {skill.name}
                      </h3>
                    </div>
                  </div>

                  {skill.description && (
                    <p className="text-sm text-[#F0EBDD]/75 leading-relaxed">
                      {skill.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#89948C]/15 font-mono text-[11px] text-[#89948C]">
                  <span className="truncate">{skill.category}</span>
                  {skill.level && (
                    <span className="text-[#D6B77B] shrink-0">{skill.level}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
