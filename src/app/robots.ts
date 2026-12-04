import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

const PRIVATE = ["/api/", "/admin"];

/**
 * Crawlers used by AI search and assistants (ChatGPT, Claude, Perplexity,
 * Gemini, Copilot, Apple). They are already covered by the "*" rule; naming
 * them makes the permission explicit, which some of them look for before
 * citing a site in an answer.
 */
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: AI_CRAWLERS, allow: "/", disallow: PRIVATE },
    ],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
