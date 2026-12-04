import { JOB_EXPERIENCES } from '@/data/experience.data';

const TAPE_CLASSES = ['tape-label-gold', 'tape-label-mint', 'tape-label-peach'] as const;

export function ExperienceScrapbook() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-poster font-bold text-4xl sm:text-[46px] leading-[1.08] text-[#214e41] tracking-tight mb-3">
          Job Experience
        </h2>
        <p className="text-[#2d433a] text-[15px] sm:text-base font-semibold leading-relaxed">
          My software engineering education at CADT, real-world full-stack builds, and applied AI
          engineering experience.
        </p>
      </div>

      <hr className="border-0 border-t-2 border-dotted border-[#c9bda6]" />

      <div className="space-y-6">
        {JOB_EXPERIENCES.map((exp, idx) => (
          <article
            key={exp.id}
            className={`space-y-2.5 ${
              idx > 0 ? 'pt-5 border-t-2 border-dotted border-[#c9bda6]/80' : ''
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <h3 className="font-poster font-bold text-lg sm:text-xl">
                  <span className={TAPE_CLASSES[idx % TAPE_CLASSES.length]}>{exp.role}</span>
                </h3>
                <p className="text-xs sm:text-sm font-bold text-[#6c6356]">
                  {exp.company} · {exp.location}
                </p>
              </div>
              <span className="bg-[#ebe1cc] text-[#214e41] border border-[#214e41]/12 px-2.5 py-1 rounded-md text-[11px] font-extrabold shrink-0">
                {exp.period}
              </span>
            </div>

            <p className="text-sm text-[#2d433a] font-medium leading-relaxed">{exp.summary}</p>

            <ul className="space-y-1">
              {exp.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-[13.5px] text-[#2d433a] leading-relaxed"
                >
                  <span className="text-[#214e41] font-extrabold mt-0.5">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {exp.techStack.map((tech) => (
                <span
                  key={tech}
                  className="bg-[#ebe1cc] px-2.5 py-0.5 rounded-md text-[11px] font-bold text-[#214e41]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
