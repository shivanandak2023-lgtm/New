import { TOOLS } from "@/lib/constants";

interface RelatedToolsProps {
  currentSlug: string;
  category: string;
}

export default function RelatedTools({ currentSlug, category }: RelatedToolsProps) {
  const sameCategoryTools = TOOLS.filter(
    (t) => t.category === category && t.slug !== currentSlug
  );

  const popularSlugs = [
    "emi-calculator",
    "gst-calculator",
    "qr-code-generator",
    "image-compressor",
    "percentage-calculator",
    "bmi-calculator",
    "sip-calculator",
    "password-generator",
  ];

  const popularTools = TOOLS.filter(
    (t) => popularSlugs.includes(t.slug) && t.slug !== currentSlug && t.category !== category
  );

  let related = sameCategoryTools.slice(0, 5);
  if (related.length < 4) {
    const needed = 5 - related.length;
    const filler = popularTools.filter(
      (t) => !related.some((r) => r.slug === t.slug)
    );
    related = [...related, ...filler.slice(0, needed)];
  }

  related = related.slice(0, 6);

  if (related.length === 0) return null;

  return (
    <section className="mt-6 sm:mt-12">
      <h2 className="text-base sm:text-xl font-bold mb-3 sm:mb-6">Related Tools</h2>
      <div className="grid grid-cols-3 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4">
        {related.map((tool) => (
          <a
            key={tool.slug}
            href={`/tools/${tool.slug}`}
            className="tool-card flex flex-col items-center text-center sm:items-start sm:text-left gap-1 sm:gap-2 p-2.5 sm:p-5 no-underline text-inherit active:scale-[0.97] transition-transform"
            style={{ WebkitTapHighlightColor: "transparent" }}
          >
            <span className="text-2xl">{tool.icon}</span>
            <h3 className="font-semibold text-[11px] sm:text-base leading-tight">{tool.name}</h3>
            <p className="hidden sm:block text-sm text-[var(--muted)] leading-relaxed">
              {tool.description}
            </p>
          </a>
        ))}
      </div>
    </section>
  );
}
