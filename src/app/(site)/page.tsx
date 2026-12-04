import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { CaseCard } from "@/components/case-card";
import { Icon } from "@/components/icon";
import { RevealGroup } from "@/components/motion";
import { ArrowLink, Button, CtaBand, Eyebrow, FaqJsonLd, FaqList, HeroBackdrop, HeroHeading, SectionHeading, StatRow } from "@/components/ui";
import { CONSULTATION_HREF, site } from "@/lib/site";
import { getCaseStudies, getIndustryNav, getServiceNav } from "@/server/content";
import type { Faq, IconKey } from "@/lib/types";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const reasons: { icon: IconKey; title: string; body: string }[] = [
  {
    icon: "users",
    title: "Experienced developers on every project",
    body: "The people you meet on the first call are the people who build your software. You can message them directly, and they explain things in plain language.",
  },
  {
    icon: "handshake",
    title: "One person to talk to",
    body: "You get a single point of contact in Canada who answers during your working day and keeps you updated without being chased.",
  },
  {
    icon: "document",
    title: "A clear scope and price before we start",
    body: "Every proposal lists what you get, what it costs and when. If something changes, you see the cost and approve it first.",
  },
  {
    icon: "lock",
    title: "You own what we build",
    body: "The code, designs and accounts are yours from day one. No licence fees and no lock-in.",
  },
];

const steps = [
  {
    when: "Day 1",
    title: "Consultation",
    body: "A free 30 minute call. We ask about your business first and the technology second.",
  },
  {
    when: "Week 1",
    title: "Scope and proposal",
    body: "You receive a short written scope, a price and a timeline. No charge and no obligation.",
  },
  {
    when: "Every 2 weeks",
    title: "Build and demo",
    body: "Every two weeks you see working software and try it yourself, so there are no surprises at the end.",
  },
  {
    when: "Launch onward",
    title: "Release and support",
    body: "We launch it with you and stay available for fixes, updates and new features afterwards.",
  },
];

const faqs: Faq[] = [
  {
    q: "What does Apps Solutions Tech do?",
    a: "Apps Solutions Tech is a custom software development company based in Toronto, Canada. We build web applications, iOS and Android apps, ERP and POS systems, AI chatbots and AI automation for small and mid-sized businesses.",
  },
  {
    q: "How much does custom software development cost?",
    a: "It depends on how much the software has to do and what it must connect to. A small project such as a chatbot or a simple app costs far less than a full ERP. After a free 30 minute call you receive a written scope and price, so you know the cost before you commit to anything.",
  },
  {
    q: "How long does it take to build an app or a custom system?",
    a: "A focused first version usually takes 8 to 16 weeks. Larger systems such as an ERP are delivered in stages, with useful parts going live along the way. You see working software every two weeks.",
  },
  {
    q: "Do you work with small businesses and startups?",
    a: "Yes. Most of our clients are small and mid-sized businesses and early stage companies. We start with the smallest version that solves the problem and add to it once it is in use.",
  },
  {
    q: "Do you work with clients outside Canada?",
    a: "Yes. We are based in Toronto and work remotely with clients across Canada, the United States and abroad. Meetings are held by video call during your working day.",
  },
  {
    q: "Can you take over or improve software we already have?",
    a: "Yes. We review the existing code and data first, then recommend whether to fix, extend or rebuild it in stages. Your current system keeps running while the work is done.",
  },
  {
    q: "Who owns the code, and what happens after launch?",
    a: "You own the code, designs and accounts from the first day. After launch we fix any defects at no charge for an agreed period and stay available for updates and new features.",
  },
];

/** Plain facts about the company, stated once in a form people and AI search tools can quote. */
const facts = [
  { label: "What we do", value: "Custom software development: web apps, mobile apps, ERP, POS, AI chatbots and AI automation" },
  { label: "Who we work with", value: "Small and mid-sized businesses and startups" },
  { label: "Where we are", value: "Toronto, Canada. We work with clients across Canada, the United States and abroad" },
  { label: "How we price", value: "A written scope and price before any work starts" },
  { label: "First step", value: "A free 30 minute consultation" },
];

export default async function HomePage() {
  const [caseStudies, serviceNav, industryNav] = await Promise.all([getCaseStudies(), getServiceNav(), getIndustryNav()]);
  const featured = caseStudies.filter((c) => c.featured).slice(0, 3);
  const quotes = caseStudies.filter((c) => c.quote).slice(0, 2);
  const { intake } = site;

  return (
    <>
      {/* Hero */}
      <section className="on-ink relative isolate overflow-hidden bg-ink text-paper">
        <HeroBackdrop src="/images/hero-towers.jpg" />
        <div className="wrap flex min-h-[calc(100svh-4rem)] flex-col justify-end pb-10 pt-20 md:min-h-[calc(100svh-4.5rem)] md:pb-14 md:pt-28">
          <div className="max-w-4xl">
            <HeroHeading label="Custom software development company in Canada" size="display">
              Software that fits the way your business works.
            </HeroHeading>
            <p className="lead mt-7 max-w-2xl text-paper/75">
              We build web and mobile apps, ERP and POS systems, and AI chatbots and automation for small and
              growing businesses. You get a clear scope, a fair price agreed up front, and a team that is easy to reach.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button href={CONSULTATION_HREF} variant="lime" arrow>
                Book a free consultation
              </Button>
              <Button href="/case-studies" variant="outline-light" className="border-paper/40">
                See our work
              </Button>
            </div>
            <p className="mt-6 text-sm text-paper/70">
              Free 30 minute call, no obligation. {intake.slotsOpen} of {intake.slotsTotal} project starts still
              open for {intake.period}.
            </p>
          </div>

          <div className="mt-14 md:mt-20">
            <StatRow stats={site.stats} tone="dark" />
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="section">
        <div className="wrap">
          <SectionHeading
            eyebrow="What we build"
            title="Software development services for your business."
            lead="From a first app to the system your whole team works in, built and supported by the same people."
            action={<ArrowLink href="/services">All services</ArrowLink>}
          />
          <RevealGroup as="ul" className="mt-12 grid border-l border-t border-rule sm:grid-cols-2 lg:grid-cols-4 md:mt-16">
            {serviceNav.map((s) => (
              <li key={s.slug} className="border-b border-r border-rule">
                <Link
                  href={`/services/${s.slug}`}
                  className="group flex h-full flex-col p-6 transition-colors hover:bg-card md:p-7"
                >
                  <div className="flex items-start justify-between">
                    <Icon name={s.icon} size={30} className="text-ink" />
                    <ArrowUpRight
                      size={18}
                      aria-hidden="true"
                      className="text-stone transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                    />
                  </div>
                  <h3 className="mt-10 text-lg font-medium leading-snug tracking-tight md:mt-14">{s.name}</h3>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-stone">{s.blurb}</p>
                </Link>
              </li>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* Why us */}
      <section className="section border-t border-rule bg-paper-deep">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Eyebrow>Why companies choose us</Eyebrow>
            <h2 className="h2 mt-3">A software team that is easy to work with.</h2>
            <p className="lead mt-5 text-stone">
              Good software depends on clear communication as much as good code. We keep both simple.
            </p>
            <div className="mt-8">
              <Button href="/about" variant="outline">
                How we work
              </Button>
            </div>
          </div>
          <ul className="border-t border-rule">
            {reasons.map((r) => (
              <li key={r.title} className="grid gap-4 border-b border-rule py-8 sm:grid-cols-[3rem_1fr] sm:gap-6">
                <Icon name={r.icon} size={30} className="text-moss" />
                <div>
                  <h3 className="h3">{r.title}</h3>
                  <p className="body mt-3 max-w-xl text-stone">{r.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Case studies */}
      <section className="section">
        <div className="wrap">
          <SectionHeading
            eyebrow="Selected work"
            title="Recent projects and what changed."
            lead="A few examples of the software we have built and the difference it made."
            action={<ArrowLink href="/case-studies">All case studies</ArrowLink>}
          />
          <RevealGroup className="mt-12 grid gap-8 md:mt-16 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((study) => (
              <CaseCard key={study.slug} study={study} />
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* Process */}
      <section className="section border-t border-rule">
        <div className="wrap">
          <SectionHeading
            eyebrow="How it works"
            title="From first call to launch in four clear steps."
          />
          <RevealGroup as="ol" className="mt-12 grid border-t border-rule md:mt-16 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li
                key={s.title}
                className={`border-b border-rule py-8 lg:border-b-0 lg:py-10 lg:pr-8 ${
                  i > 0 ? "lg:border-l lg:pl-8" : ""
                } ${i % 2 === 1 ? "md:border-l md:pl-8" : "md:pr-8"}`}
              >
                <p className="eyebrow text-moss">
                  0{i + 1} / {s.when}
                </p>
                <h3 className="h3 mt-6">{s.title}</h3>
                <p className="body mt-3 text-stone">{s.body}</p>
              </li>
            ))}
          </RevealGroup>
          <div className="mt-10 flex flex-col items-start gap-4 rounded-xl border border-rule bg-card p-6 sm:flex-row sm:items-center sm:justify-between md:p-8">
            <p className="max-w-xl text-lg font-medium leading-snug tracking-tight">
              Step one costs nothing and takes 30 minutes. Pick a time that suits you.
            </p>
            <Button href={CONSULTATION_HREF} arrow>
              Choose a time
            </Button>
          </div>
        </div>
      </section>

      {/* Industries */}
      <section className="section border-t border-rule bg-paper-deep">
        <div className="wrap">
          <SectionHeading
            eyebrow="Industries"
            title="Software built for your industry."
            lead="We learn how your business runs day to day, then shape the software around it."
            action={<ArrowLink href="/industries">All industries</ArrowLink>}
          />
          <RevealGroup as="ul" className="mt-12 grid border-t border-rule md:mt-16 md:grid-cols-2 md:gap-x-16">
            {industryNav.map((ind) => (
              <li key={ind.slug} className="border-b border-rule">
                <Link href={`/industries/${ind.slug}`} className="group flex items-center gap-5 py-6">
                  <Icon name={ind.icon} size={28} className="shrink-0 text-moss" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-medium tracking-tight">{ind.name}</span>
                    <span className="mt-1 block text-[0.9375rem] leading-snug text-stone">{ind.blurb}</span>
                  </span>
                  <ArrowUpRight
                    size={18}
                    aria-hidden="true"
                    className="shrink-0 text-stone transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                  />
                </Link>
              </li>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* Client voices */}
      {quotes.length > 0 && (
        <section className="section">
          <div className="wrap">
            <Eyebrow>In our clients&rsquo; words</Eyebrow>
            <div className="mt-10 grid gap-12 md:grid-cols-2 md:gap-16">
              {quotes.map((c) => (
                <figure key={c.slug} className="border-t border-ink pt-8">
                  <blockquote className="text-xl font-medium leading-snug tracking-tight md:text-2xl">
                    &ldquo;{c.quote!.text}&rdquo;
                  </blockquote>
                  <figcaption className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-stone">
                    <span>{c.quote!.role}</span>
                    <ArrowLink href={`/case-studies/${c.slug}`}>Read the case study</ArrowLink>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Company facts */}
      <section className="section border-t border-rule bg-paper-deep">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <div>
            <Eyebrow>At a glance</Eyebrow>
            <h2 className="h2 mt-3">A custom software development company in Toronto, Canada.</h2>
            <p className="body mt-5 text-stone">
              {site.name} designs, builds and supports custom software for small and mid-sized businesses: web
              applications, mobile apps for iOS and Android, ERP and POS systems, AI chatbots and AI automation.
            </p>
          </div>
          <dl className="border-t border-rule">
            {facts.map((f) => (
              <div key={f.label} className="grid gap-1 border-b border-rule py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="text-sm text-stone">{f.label}</dt>
                <dd className="font-medium leading-snug">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* FAQ */}
      <section className="section border-t border-rule">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <div>
            <Eyebrow>Before you ask</Eyebrow>
            <h2 className="h2 mt-3">Common questions about working with us.</h2>
            <p className="body mt-5 text-stone">
              Something else on your mind?{" "}
              <Link href="/contact" className="link text-ink">
                Ask us directly
              </Link>
              . You will get a reply within one business day.
            </p>
          </div>
          <FaqList items={faqs} />
        </div>
        <FaqJsonLd items={faqs} />
      </section>

      <CtaBand />
    </>
  );
}
