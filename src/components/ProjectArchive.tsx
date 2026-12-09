import { useState } from 'react';
import type { ProjectCategory, ProjectItem } from '../types/portfolio';
import { ProjectCard } from './ProjectCard';
import { ProjectDetailModal } from './ProjectDetailModal';

interface ProjectArchiveProps {
  projects: ProjectItem[];
}

const PROJECT_CATEGORIES: Array<'All' | ProjectCategory> = [
  'All',
  'Web Development',
  'Frontend',
  'Backend',
  'Full Stack',
  'UI/UX',
  'Experimental Projects',
  'Other',
];

export function ProjectArchive({ projects }: ProjectArchiveProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProjectCategory>('All');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const filtered =
    selectedCategory === 'All'
      ? projects
      : projects.filter((p) => p.category === selectedCategory);

  return (
    <section id="projects" className="py-20 sm:py-24 border-b border-[#89948C]/20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="font-mono text-xs text-[#D6B77B] mb-2">03. Digital Archive</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F0EBDD]">
              Selected Works & Systems
            </h2>
          </div>
          <p className="font-mono text-xs text-[#89948C] tabular-nums">
            {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'} indexed
          </p>
        </div>

        {/* Interactive Category Filter */}
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="flex flex-wrap gap-1.5 mb-8 border border-[#89948C]/25 bg-[#192723] p-1.5"
        >
          {PROJECT_CATEGORIES.map((category) => {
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

        {/* Archive Grid */}
        {filtered.length === 0 ? (
          <div className="border border-[#89948C]/25 bg-[#192723] p-10 text-center font-mono text-xs text-[#89948C]">
            No projects found in category "{selectedCategory}". Add or categorize projects via /admin.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onSelect={(proj) => setActiveProject(proj)}
              />
            ))}
          </div>
        )}
      </div>

      <ProjectDetailModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
      />
    </section>
  );
}
