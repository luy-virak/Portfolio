import { useState } from 'react';
import { ProjectCategory } from '@shared/types/portfolio';
import { PROJECT_CATEGORIES, SCRAPBOOK_PROJECTS } from '@/data/projects.data';

interface WorkScrapbookProps {
  onExploreWorld: () => void;
}

const TAPE_CLASSES = ['tape-label-gold', 'tape-label-mint', 'tape-label-peach'] as const;

export function WorkScrapbook({ onExploreWorld }: WorkScrapbookProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('All');

  const visibleProjects =
    selectedCategory === 'All'
      ? SCRAPBOOK_PROJECTS
      : SCRAPBOOK_PROJECTS.filter((p) => p.category === selectedCategory);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-poster font-bold text-4xl sm:text-[46px] leading-[1.08] text-[#214e41] tracking-tight mb-3">
          Things I&apos;ve Built
        </h2>
        <p className="text-[#2d433a] text-[15px] sm:text-base font-semibold leading-relaxed">
          A curated scrapbook of software engineering, AI, and creative web projects.
        </p>

        <div className="flex flex-wrap gap-2 mt-4">
          {PROJECT_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-3 py-1 text-xs font-extrabold cursor-pointer ${
                  active ? 'pill-apricot text-[#214e41]' : 'pill-cream text-[#2d433a]'
                }`}
              >
                {cat === 'All' ? `All (${SCRAPBOOK_PROJECTS.length})` : cat}
              </button>
            );
          })}
        </div>
      </div>

      <hr className="border-0 border-t-2 border-dotted border-[#c9bda6]" />

      <div className="space-y-6">
        {visibleProjects.map((project, idx) => (
          <article
            key={project.id}
            className={`space-y-2.5 ${
              idx > 0 ? 'pt-5 border-t-2 border-dotted border-[#c9bda6]/80' : ''
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-poster font-bold text-lg sm:text-xl">
                <span className={TAPE_CLASSES[idx % TAPE_CLASSES.length]}>
                  {idx + 1}. {project.title}
                </span>
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="bg-[#ebe1cc] px-2.5 py-0.5 rounded-md text-[11px] font-bold text-[#214e41]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <p className="text-xs font-bold text-[#7c705e] uppercase tracking-wider">
              {project.subtitle} · {project.metrics}
            </p>

            <p className="text-sm text-[#2d433a] font-medium leading-relaxed">
              {project.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {project.id === 'viraks-world' && (
                <button
                  type="button"
                  onClick={onExploreWorld}
                  className="pill-apricot rounded-lg px-3 py-1 text-xs font-extrabold text-[#214e41] cursor-pointer"
                >
                  Explore in 3D &gt;
                </button>
              )}
              <a
                href={project.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-extrabold text-[#214e41] hover:underline"
              >
                <span>View on GitHub</span>
                <span>↗</span>
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
