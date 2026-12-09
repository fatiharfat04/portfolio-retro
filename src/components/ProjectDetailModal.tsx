import { useEffect } from 'react';
import { ExternalLink, Github, X } from 'lucide-react';
import type { ProjectItem } from '../types/portfolio';
import { ProjectBlueprintVisual } from './ProjectBlueprintVisual';

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectDetailModal({ project, onClose }: ProjectDetailModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101B19]/85 backdrop-blur-sm p-4 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl border border-[#89948C]/40 bg-[#192723] my-auto max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Title Bar */}
        <div className="flex items-center justify-between gap-4 border-b border-[#89948C]/25 bg-[#101B19] px-5 py-3.5 shrink-0">
          <div className="flex items-center gap-2 font-mono text-xs min-w-0">
            <span className="text-[#A4D65E] font-semibold">{project.code}</span>
            <span className="text-[#89948C]" aria-hidden="true">·</span>
            <span className="text-[#D6B77B]">{project.status}</span>
            <span className="text-[#89948C]" aria-hidden="true">·</span>
            <span className="text-[#89948C] truncate">{project.category}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex items-center justify-center w-9 h-9 border border-[#89948C]/30 text-[#F0EBDD] hover:border-[#A4D65E] hover:text-[#A4D65E] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h3
                id="project-modal-title"
                className="font-display text-2xl sm:text-3xl font-bold text-[#F0EBDD]"
              >
                {project.title}
              </h3>
              <span className="font-mono text-xs text-[#89948C] tabular-nums">
                Year: {project.year}
              </span>
            </div>
            <p className="font-mono text-xs text-[#D7E6C4]">
              {project.techStack.join(' · ')}
            </p>
          </div>

          {/* Visual Showcase */}
          <div className="border border-[#89948C]/25 bg-[#101B19] aspect-[16/9] overflow-hidden">
            {project.thumbnailUrl ? (
              <img
                src={project.thumbnailUrl}
                alt={`${project.title} screenshot`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <ProjectBlueprintVisual
                type={project.blueprintType}
                code={project.code}
                title={project.title}
              />
            )}
          </div>

          {project.screenshots && project.screenshots.length > 0 && (
            <div className="space-y-2">
              <p className="font-mono text-xs text-[#D6B77B]">ADDITIONAL SCREENSHOTS</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {project.screenshots.map((shot, idx) => (
                  <div key={idx} className="border border-[#89948C]/25 bg-[#101B19] aspect-[16/10] overflow-hidden">
                    <img
                      src={shot}
                      alt={`${project.title} view ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Overview */}
          <div className="space-y-2">
            <h4 className="font-mono text-xs text-[#D6B77B]">OVERVIEW</h4>
            <p className="text-sm sm:text-base text-[#F0EBDD]/90 leading-relaxed">
              {project.overview}
            </p>
          </div>

          {/* Problem & Solution */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-b border-[#89948C]/20 py-5">
            <div className="space-y-2">
              <h4 className="font-mono text-xs text-[#D6B77B]">PROBLEM STATEMENT</h4>
              <p className="text-sm text-[#F0EBDD]/85 leading-relaxed">
                {project.problemStatement}
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-mono text-xs text-[#A4D65E]">SOLUTION</h4>
              <p className="text-sm text-[#F0EBDD]/85 leading-relaxed">
                {project.solution}
              </p>
            </div>
          </div>

          {/* Key Features */}
          {project.keyFeatures.length > 0 && (
            <div className="space-y-2.5">
              <h4 className="font-mono text-xs text-[#D6B77B]">KEY FEATURES</h4>
              <ul className="space-y-2">
                {project.keyFeatures.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-[#F0EBDD]/85">
                    <span className="font-mono text-xs text-[#A4D65E] mt-0.5 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Challenges */}
          {project.challenges && (
            <div className="space-y-2 border border-[#89948C]/20 bg-[#101B19]/60 p-4">
              <h4 className="font-mono text-xs text-[#D6B77B]">ENGINEERING CHALLENGES</h4>
              <p className="text-sm text-[#D7E6C4]/90 leading-relaxed">
                {project.challenges}
              </p>
            </div>
          )}
        </div>

        {/* Footer Links */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#89948C]/25 bg-[#101B19] px-5 py-4 shrink-0">
          <div className="flex flex-wrap items-center gap-3">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#89948C]/40 bg-[#192723] px-4 py-2 font-mono text-xs text-[#F0EBDD] hover:border-[#A4D65E] hover:text-[#A4D65E] transition-colors"
              >
                <Github className="w-3.5 h-3.5" aria-hidden="true" />
                <span>GitHub Repository</span>
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#A4D65E] px-4 py-2 font-mono text-xs font-semibold text-[#101B19] hover:bg-[#D7E6C4] transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Live Demo</span>
              </a>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="font-mono text-xs text-[#89948C] hover:text-[#F0EBDD] px-3 py-2"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
