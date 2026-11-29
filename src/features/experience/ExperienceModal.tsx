import { JOB_EXPERIENCES } from '@/data/experience.data';
import { VintagePaperModal } from '@/components/ui/VintagePaperModal';

interface ExperienceModalProps {
  onClose: () => void;
  onExploreWork: () => void;
}

export function ExperienceModal({ onClose, onExploreWork }: ExperienceModalProps) {
  return (
    <VintagePaperModal
      title="JOB EXPERIENCE"
      ariaLabel="Job Experience Poster"
      onClose={onClose}
      footerActionLabel="My Work ›"
      onFooterAction={onExploreWork}
      maxWidthClass="max-w-[640px]"
    >
      <div className="space-y-6">
        <p className="text-center font-poster font-bold text-sm sm:text-base tracking-[0.03em] uppercase text-[#381f10]">
          ENGINEERING ROLES &amp; PRACTICAL EXPERIENCE
        </p>

        <div className="space-y-5">
          {JOB_EXPERIENCES.map((exp, idx) => (
            <article
              key={exp.id}
              className={`space-y-2.5 text-center sm:text-left ${
                idx > 0 ? 'pt-5 border-t-2 border-dashed border-[#381f10]/30' : ''
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <div>
                  <h3 className="font-poster font-bold text-lg sm:text-[21px] leading-snug text-[#381f10]">
                    {exp.role}
                  </h3>
                  <p className="font-poster font-semibold text-sm text-[#5a3319]">
                    {exp.company} · {exp.location}
                  </p>
                </div>

                <span className="self-center sm:self-start px-3 py-1 rounded-lg bg-[#efd8b2] border-2 border-[#381f10] font-poster font-bold text-xs text-[#381f10] shadow-[0_2px_0_#381f10] shrink-0">
                  {exp.period}
                </span>
              </div>

              <p className="font-poster font-medium text-[14.5px] sm:text-[15.5px] leading-relaxed text-[#3b2212]">
                {exp.summary}
              </p>

              <ul className="space-y-1 text-left">
                {exp.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 font-poster text-[13.5px] sm:text-sm leading-relaxed text-[#3f2414]"
                  >
                    <span className="font-bold text-[#381f10] mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap justify-center sm:justify-start gap-1.5 pt-1">
                {exp.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2.5 py-0.5 rounded-md bg-[#efd8b2]/85 border-[1.8px] border-[#381f10] font-poster font-semibold text-xs text-[#381f10]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </VintagePaperModal>
  );
}
