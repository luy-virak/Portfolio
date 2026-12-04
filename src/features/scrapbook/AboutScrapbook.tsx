import { CORE_TECH_STACK, DEVELOPER_PROFILE } from '@/data/about.data';
import { TechItemIcon } from '@/components/ui/TechStackIcons';

export function AboutScrapbook() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-poster font-bold text-4xl sm:text-[48px] leading-[1.08] text-[#214e41] tracking-tight mb-4">
          Hi, I&apos;m Virak!
        </h2>
        <p className="text-[#2d433a] text-[15px] sm:text-base font-semibold leading-relaxed">
          {DEVELOPER_PROFILE.bio}
        </p>
      </div>

      <hr className="border-0 border-t-2 border-dotted border-[#c9bda6]" />

      <section className="space-y-3">
        <h3 className="font-poster font-bold text-xl sm:text-2xl">
          <span className="tape-label-gold">What I make</span>
        </h3>
        <p className="text-[#2d433a] text-[14.5px] sm:text-[15px] font-medium leading-relaxed">
          From bilingual Khmer/English café ordering systems and 100% offline pharmacy desktop apps
          to NLP pipelines and Three.js miniature worlds, I enjoy owning the whole stack—clean
          backend APIs, snappy React interfaces, and thoughtful visual polish.
        </p>
      </section>

      <section className="space-y-3.5">
        <h3 className="font-poster font-bold text-xl sm:text-2xl">
          <span className="tape-label-mint">Core Tech Stack</span>
        </h3>
        <div className="space-y-3">
          {CORE_TECH_STACK.map((group) => (
            <div key={group.category} className="space-y-1.5">
              <div className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#7c705e]">
                {group.category}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <span
                    key={item.name}
                    className="inline-flex items-center gap-1.5 bg-[#ebe1cc] text-[#214e41] border border-[#214e41]/12 px-2.5 py-1 rounded-md text-xs font-bold"
                  >
                    <TechItemIcon id={item.icon} />
                    <span>{item.name}</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="font-poster font-bold text-xl sm:text-2xl">
          <span className="tape-label-peach">The little details</span>
        </h3>
        <p className="text-[#2d433a] text-[14.5px] sm:text-[15px] font-medium leading-relaxed">
          When I&apos;m away from my keyboard, you&apos;ll usually find me out on long cycling
          rides, training for distance running, tinkering with audio gear, or relaxing by the water
          with freshwater fishing.
        </p>
      </section>

      <section className="space-y-3">
        <h3 className="font-poster font-bold text-xl sm:text-2xl">
          <span className="tape-label-gold">Why a little planet?</span>
        </h3>
        <p className="text-[#2d433a] text-[14.5px] sm:text-[15px] font-medium leading-relaxed">
          Standard portfolios can feel a bit flat. I wanted a tiny, sunlit corner of the internet
          where you can wander down dirt paths, say hi to a golden retriever and friendly neighbors,
          peek at my projects, and explore at your own pace.
        </p>
      </section>
    </div>
  );
}
