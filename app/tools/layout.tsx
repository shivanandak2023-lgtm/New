"use client";

import { usePathname } from "next/navigation";
import { TOOLS, CATEGORIES } from "@/lib/constants";
import { TOOL_FAQS } from "@/lib/tool-faqs";
import Breadcrumbs from "@/components/Breadcrumbs";
import ToolFAQ from "@/components/ToolFAQ";
import RelatedTools from "@/components/RelatedTools";

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Extract slug from /tools/[slug] or /tools/[slug]/...
  const segments = pathname.split("/").filter(Boolean);
  const slug = segments.length >= 2 && segments[0] === "tools" ? segments[1] : null;

  const tool = slug ? TOOLS.find((t) => t.slug === slug) : null;

  if (!tool) {
    return <>{children}</>;
  }

  const category = CATEGORIES.find((c) => c.slug === tool.category);
  const categoryName = category?.name ?? tool.category;
  const faqs = TOOL_FAQS[tool.slug] ?? [];

  return (
    <>
      <div className="max-w-4xl mx-auto px-4 pt-3 sm:pt-4">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: categoryName, href: `/#${tool.category}` },
            { label: tool.name },
          ]}
        />
      </div>
      {children}
      <div className="max-w-4xl mx-auto px-4 pb-8">
        {faqs.length > 0 && <ToolFAQ faqs={faqs} />}
        <RelatedTools currentSlug={tool.slug} category={tool.category} />
      </div>
    </>
  );
}
