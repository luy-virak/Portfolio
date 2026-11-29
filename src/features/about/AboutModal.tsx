import { Github, Linkedin, Mail } from 'lucide-react';
import { CORE_TECH_STACK, DEVELOPER_PROFILE } from '@/data/about.data';
import { TechItemIcon } from '@/components/ui/TechStackIcons';
import { VintagePaperModal } from '@/components/ui/VintagePaperModal';

interface AboutModalProps {
  onClose: () => void;
  onExploreExperience: () => void;
}

export function AboutModal({ onClose, onExploreExperience }: AboutModalProps) {
  return (
    <VintagePaperModal
      title="ABOUT ME"
      ariaLabel="About Me — Luy Virak"
      onClose={onClose}
      footerActionLabel="Job Experience ›"
      onFooterAction={onExploreExperience}
      maxWidthClass="max-w-[680px]"
    >
      <div className="space-y-6 text-[#381f10]">
        {/* Intro Bio */}
        <div className="text-center space-y-2.5">
          <h3 className="font-poster font-bold text-2xl sm:text-[28px] leading-tight tracking-[0.02em] uppercase text-[#381f10]">
            {DEVELOPER_PROFILE.fullName}
          </h3>
          <p className="font-poster font-bold text-sm sm:text-base tracking-[0.03em] uppercase text-[#5a3319]">
            {DEVELOPER_PROFILE.headline}
          </p>
          <p className="font-poster font-medium text-[15px] sm:text-[16px] leading-[1.5] text-[#3b2212] max-w-[560px] mx-auto pt-1">
            {DEVELOPER_PROFILE.bio}
          </p>
        </div>

        {/* Core Tech Stack with Icons */}
        <div className="pt-4 border-t-2 border-dashed border-[#381f10]/30 space-y-3.5">
          <h4 className="text-center font-poster font-bold text-lg sm:text-xl tracking-[0.04em] uppercase text-[#381f10]">
            Core Tech Stack
          </h4>

          <div className="space-y-3">
            {CORE_TECH_STACK.map((group) => (
              <div key={group.category} className="space-y-1.5">
                <div className="font-poster font-bold text-xs sm:text-[13px] uppercase tracking-[0.04em] text-[#5a3319]">
                  {group.category}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((item) => (
                    <span
                      key={item.name}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#efd8b2]/95 border-[1.8px] border-[#381f10] font-poster font-semibold text-xs text-[#381f10] shadow-[0_2px_0_#381f10]"
                    >
                      <TechItemIcon id={item.icon} />
                      <span>{item.name}</span>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Let's Connect */}
        <div className="pt-4 border-t-2 border-dashed border-[#381f10]/30 text-center space-y-3">
          <h4 className="font-poster font-bold text-lg sm:text-xl tracking-[0.04em] uppercase text-[#381f10]">
            Let’s Connect
          </h4>
          <p className="font-poster font-medium text-sm sm:text-[15px] leading-relaxed text-[#3b2212] max-w-[500px] mx-auto">
            {DEVELOPER_PROFILE.connectTagline}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <a
              href={DEVELOPER_PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="vintage-paper-btn px-3.5 py-1.5 font-poster font-semibold text-xs sm:text-sm inline-flex items-center gap-1.5"
            >
              <Github className="w-4 h-4 shrink-0" />
              <span>{DEVELOPER_PROFILE.githubLabel}</span>
            </a>

            <a
              href={DEVELOPER_PROFILE.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="vintage-paper-btn px-3.5 py-1.5 font-poster font-semibold text-xs sm:text-sm inline-flex items-center gap-1.5"
            >
              <Linkedin className="w-4 h-4 shrink-0 text-[#1d4ed8]" />
              <span>{DEVELOPER_PROFILE.linkedinLabel}</span>
            </a>

            <a
              href={`mailto:${DEVELOPER_PROFILE.email}`}
              className="vintage-paper-btn px-3.5 py-1.5 font-poster font-semibold text-xs sm:text-sm inline-flex items-center gap-1.5"
            >
              <Mail className="w-4 h-4 shrink-0 text-[#a6341d]" />
              <span>{DEVELOPER_PROFILE.email}</span>
            </a>
          </div>
        </div>
      </div>
    </VintagePaperModal>
  );
}
