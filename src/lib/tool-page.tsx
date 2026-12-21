import { ToolLayout } from "@/components/ToolLayout";
import { ToolPanel } from "@/components/ToolPanel";
import { getContent } from "./content";
import { getTool } from "./tools";
import { guides as allGuides } from "./guides";
import {
  createBreadcrumbJsonLd,
  createFaqJsonLd,
  createHowToJsonLd,
  createWebApplicationJsonLd,
} from "./seo";

export function ToolPage({ toolId }: { toolId: string }) {
  const tool = getTool(toolId);
  const page = getContent(toolId);
  const appJsonLd = createWebApplicationJsonLd(tool);
  const breadcrumbJsonLd = createBreadcrumbJsonLd(tool);
  const howToJsonLd = page.howTo && page.howTo.length > 0 ? createHowToJsonLd(tool, page.howTo) : null;
  const faqJsonLd = page.faq && page.faq.length > 0 ? createFaqJsonLd(page.faq) : null;
  // Related guides: curated content links first, then guides whose CTA or
  // related-tools point at this tool — descriptive title anchors.
  const guideLinks = [...(page.guides ?? [])];
  for (const g of allGuides) {
    if (guideLinks.length >= 6) break;
    if ((g.cta.href === tool.href || g.related.includes(toolId)) && !guideLinks.some((l) => l.href === g.href)) {
      guideLinks.push({ label: g.title, href: g.href });
    }
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      {howToJsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }} />
      )}
      {faqJsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      )}
      <ToolLayout tool={tool} intro={page.intro} definition={page.definition} howTo={page.howTo} content={page.content} faq={page.faq} sources={page.sources} guides={guideLinks}>
        <ToolPanel kind={toolId} />
      </ToolLayout>
    </>
  );
}
