import { useState } from 'react';
import { Code2, ExternalLink } from 'lucide-react';
import { PortfolioProject, ProjectCategory } from '@shared/types/portfolio';
import { PORTFOLIO_PROJECTS, PROJECT_CATEGORIES } from '@/data/projects.data';
import { VintagePaperModal } from '@/components/ui/VintagePaperModal';

interface WorkModalProps {
  onClose: () => void;
  onJumpToContact: () => void;
}

export function WorkModal({ onClose, onJumpToContact }: WorkModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('All');
  const [inspectedProject, setInspectedProject] = useState<PortfolioProject | null>(null);

  const visibleProjects =
    selectedCategory === 'All'
      ? PORTFOLIO_PROJECTS
      : PORTFOLIO_PROJECTS.filter((p) => p.category === selectedCategory);

  return (
    <VintagePaperModal
      title="MY WORK"
      ariaLabel="My Work Showcase Poster"
      onClose={onClose}
      footerActionLabel="Contact Me ›"
      onFooterAction={onJumpToContact}
      maxWidthClass="max-w-[660px]"
    >
      <div className="space-y-5">
        <div className="flex flex-col items-center text-center space-y-3">
          <p className="font-poster font-bold text-sm sm:text-base tracking-[0.03em] uppercase text-[#381f10]">
            SELECTED 3D &amp; FULL-STACK PROJECTS
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {PROJECT_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 font-poster font-semibold text-xs cursor-pointer ${
                    active ? 'vintage-paper-btn-dark' : 'vintage-paper-btn'
                  }`}
                >
                  {cat === 'All' ? `All (${PORTFOLIO_PROJECTS.length})` : cat}
                </button>
              );
            })}
          </div>
        </div>

        {inspectedProject && (
          <div className="p-4 rounded-xl bg-[#f2dfc0] border-2 border-[#381f10] shadow-[0_3px_0_#381f10] flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
            <div className="space-y-0.5">
              <p className="font-poster font-bold text-sm text-[#381f10]">
                {inspectedProject.title} ({inspectedProject.metrics})
              </p>
              <p className="font-poster text-xs text-[#4b2b18]">
                Close this poster to roam the live 3D island scene with WASD or click-to-walk!
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="vintage-paper-btn-dark px-3.5 py-1.5 font-poster font-semibold text-xs cursor-pointer"
              >
                Try in 3D ›
              </button>
              <button
                type="button"
                onClick={() => setInspectedProject(null)}
                className="vintage-paper-btn px-2.5 py-1.5 font-poster font-semibold text-xs cursor-pointer"
              >
                Hide
              </button>
            </div>
          </div>
        )}

        <div className="space-y-5">
          {visibleProjects.map((project, idx) => (
            <article
              key={project.id}
              className={`space-y-2.5 ${
                idx > 0 ? 'pt-5 border-t-2 border-dashed border-[#381f10]/30' : ''
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#381f10] text-[#f5e4c4] font-poster font-bold text-xs">
                      {project.indexTag}
                    </span>
                    <h3 className="font-poster font-bold text-lg sm:text-[21px] text-[#381f10]">
                      {project.title}
                    </h3>
                  </div>
                  <p className="font-poster font-semibold text-sm text-[#5a3319] mt-0.5">
                    {project.subtitle}
                  </p>
                </div>

                <span className="self-start px-2.5 py-0.5 rounded-lg bg-[#efd8b2] border-2 border-[#381f10] font-poster font-bold text-xs text-[#381f10]">
                  {project.category}
                </span>
              </div>

              <p className="font-poster font-medium text-[14.5px] sm:text-[15.5px] leading-relaxed text-[#3b2212]">
                {project.description}
              </p>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-0.5 rounded-md bg-[#efd8b2]/85 border-[1.8px] border-[#381f10] font-poster font-semibold text-xs text-[#381f10]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setInspectedProject(project)}
                    className="vintage-paper-btn-dark px-3.5 py-1.5 font-poster font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Launch Demo</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href={project.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="vintage-paper-btn px-3 py-1.5 font-poster font-semibold text-xs inline-flex items-center gap-1.5"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>Source</span>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </VintagePaperModal>
  );
}
