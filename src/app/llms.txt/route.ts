import { site } from "@/lib/site";
import { getCaseStudies, getConsultations, getIndustries, getServices } from "@/server/content";

/**
 * GET /llms.txt
 * A plain-text summary of the company and its pages for AI assistants and AI
 * search (ChatGPT, Claude, Perplexity, Gemini). It follows the llms.txt
 * convention: a title, a short summary, then lists of links with one line
 * each. It is built from the same database content as the pages, so it stays
 * current when content is edited in the admin panel.
 */
export async function GET() {
  const [services, industries, caseStudies, consultations] = await Promise.all([
    getServices(),
    getIndustries(),
    getCaseStudies(),
    getConsultations(),
  ]);
  const office = site.offices[0];
  const link = (path: string, label: string, note: string) => `- [${label}](${site.url}${path}): ${note}`;

  const text = `# ${site.name}

> ${site.name} is a custom software development company based in ${office.city}, ${office.country}. It designs, builds and supports web applications, iOS and Android apps, ERP systems, POS systems, AI chatbots and AI automation for small and mid-sized businesses.

## Key facts

- Company: ${site.name}
- Type: Custom software development company
- Location: ${office.city}, ${office.country}
- Works with: small and mid-sized businesses and startups in Canada, the United States and abroad, remotely
- Services: ${services.map((s) => s.name).join(", ")}
- Industries: ${industries.map((i) => i.name).join(", ")}
- Pricing: a written scope and price is agreed before any work starts
- First step: a free 30 minute consultation, booked online at ${site.url}/consultation
- Code ownership: clients own the source code, designs and accounts from the first day
- Contact: ${site.email}
- Office hours: ${office.hours}

## Services

${services.map((s) => link(`/services/${s.slug}`, s.name, s.summary || s.tagline)).join("\n")}

## Industries

${industries.map((i) => link(`/industries/${i.slug}`, `${i.name} software development`, i.summary || i.tagline)).join("\n")}

## Case studies

${caseStudies.map((c) => link(`/case-studies/${c.slug}`, c.title, `${c.client}. ${c.summary}`)).join("\n")}

## Free consultations

${consultations.map((c) => link(`/consultation/${c.slug}`, `${c.name} (${c.duration} minutes)`, c.summary)).join("\n")}

## Company

${[
  link("/about", "About", "Who we are, how we work and how we hire."),
  link("/services", "All services", "Every software development service we offer."),
  link("/industries", "All industries", "The industries we build software for."),
  link("/case-studies", "All case studies", "Projects we have delivered and their results."),
  link("/careers", "Careers", "Open roles and the hiring process."),
  link("/contact", "Contact", "Send a project brief and get a reply within one business day."),
].join("\n")}
`;

  return new Response(text, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
