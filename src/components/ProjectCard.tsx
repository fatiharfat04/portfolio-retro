import { useEffect, useState } from 'react';
import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import type { ProjectItem } from '../types/portfolio';
import { ProjectBlueprintVisual } from './ProjectBlueprintVisual';

interface ProjectCardProps {
  project: ProjectItem;
  onSelect: (project: ProjectItem) => void;
}

export function ProjectCard({ project, onSelect }: ProjectCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [project.thumbnailUrl]);

  const statusColor =
    project.status === 'COMPLETED'
      ? 'text-[#A4D65E]'
      : project.status === 'ACTIVE'
      ? 'text-[#D6B77B]'
      : 'text-[#89948C]';

  return (
    <article className="group border border-[#89948C]/30 bg-[#192723] flex flex-col justify-between hover:border-[#A4D65E]/80 transition-colors">
      <div>
        {/* Window Header Metadata Bar (Unboxed text with typographic separators) */}
        <div className="flex items-center justify-between gap-2 border-b border-[#89948C]/20 bg-[#101B19] px-4 py-2.5 font-mono text-[11px]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[#F0EBDD] font-semibold shrink-0">{project.code}</span>
            <span className="text-[#89948C]" aria-hidden="true">·</span>
            <span className="text-[#89948C] truncate">{project.category}</span>
          </div>
          <span className={`shrink-0 ${statusColor}`}>{project.status}</span>
        </div>

        {/* Visual Frame: Real screenshot if provided, otherwise vector architecture schematic */}
        <button
          type="button"
          onClick={() => onSelect(project)}
          className="block w-full aspect-[16/10] border-b border-[#89948C]/20 bg-[#101B19] overflow-hidden text-left focus-visible:outline-offset-[-2px]"
          aria-label={`Inspect details for ${project.title}`}
        >
          {project.thumbnailUrl && !imgFailed ? (
            <img
              src={project.thumbnailUrl}
              alt={`${project.title} preview`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
            />
          ) : (
            <ProjectBlueprintVisual
              type={project.blueprintType}
              code={project.code}
              title={project.title}
            />
          )}
        </button>

        {/* Body */}
        <div className="p-5 space-y-3">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-display text-xl font-bold text-[#F0EBDD] group-hover:text-[#A4D65E] transition-colors">
              {project.title}
            </h3>
            <span className="font-mono text-xs text-[#89948C] tabular-nums shrink-0">
              {project.year}
            </span>
          </div>

          <p className="text-sm text-[#F0EBDD]/80 leading-relaxed line-clamp-3">
            {project.shortDescription}
          </p>

          {/* Unboxed Tech Stack Line */}
          <p className="font-mono text-xs text-[#D7E6C4]/80 pt-1">
            {project.techStack.join(' · ')}
          </p>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-5 py-3.5 border-t border-[#89948C]/20 flex items-center justify-between gap-3 bg-[#101B19]/40">
        <div className="flex items-center gap-4">
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#89948C] hover:text-[#F0EBDD] transition-colors whitespace-nowrap"
            >
              <Github className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Code</span>
            </a>
          )}
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#D6B77B] hover:text-[#F0EBDD] transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Live</span>
            </a>
          )}
        </div>

        <button
          type="button"
          onClick={() => onSelect(project)}
          className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#A4D65E] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
        >
          <span>Project Details</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
