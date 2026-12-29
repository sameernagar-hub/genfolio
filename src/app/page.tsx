import { ArrowDownToLine } from "lucide-react";
import {
  awardOf, eventOf, evidenceBySkill, liveProjects, orgOf, person, principles, projectHref, projectOf, projects, projectsForRole, rankedSkills, roleOf, roles, skillOf,
} from "@/content/graph";
import { groupLabels } from "@/content/skills";
import { Interview } from "@/components/Interview";
import { AskBar } from "@/components/AskLine";
import { CommandPalette } from "@/components/CommandPalette";
import { ContactDialog } from "@/components/ContactDialog";
import { ContactPanel } from "@/components/ContactPanel";
import { Experience, type RoleView } from "@/components/Experience";
import { Leadership } from "@/components/Leadership";
import { GitHubFeed } from "@/components/GitHubFeed";
import { Principles, type PrincipleView } from "@/components/Principles";
import { Projects, type ProjectView } from "@/components/Projects";
import { Proof } from "@/components/Proof";
import { Research } from "@/components/Research";
import { Sidebar } from "@/components/Sidebar";
import { SkillGraph, type SkillView } from "@/components/SkillGraph";
import { MotionRoot, ScrollProgress, ScrollWords } from "@/components/motion";
import { Hydrated, Reveal, SectionHeader } from "@/components/ui";

// Re-render at most hourly so the GitHub feed stays fresh without an API call per visit.
export const revalidate = 3600;

export default function Home() {
  const now = roleOf(person.now)!;
  const nowLabel = `${now.title.split(" & ")[0]} at ${orgOf(now).name}`;

  const projectViews: ProjectView[] = projects.map((p) => {
    const award = p.award ? awardOf(p.award) : undefined;
    return {
      ...p,
      stackLabels: p.skills.map((s) => skillOf(s)!.label),
      awardLabel: award ? `${award.title} · ${award.eventNode.name.replace(/ \(.*\)/, "")}` : undefined,
      eventLabel: p.event ? eventOf(p.event)?.name : undefined,
    };
  });

  const principleViews: PrincipleView[] = principles.map((p) => ({
    id: p.id,
    title: p.title,
    line: p.line,
    proof: p.proof.map((pr) => {
      const proj = pr.project ? projectOf(pr.project) : undefined;
      const role = pr.role ? roleOf(pr.role) : undefined;
      return { label: proj?.name ?? (role ? orgOf(role).name : ""), note: pr.note, href: proj ? projectHref(proj) : undefined };
    }),
  }));

  const roleViews: RoleView[] = roles.filter((r) => r.timeline !== false).map((r) => {
    const org = orgOf(r);
    const stack = [...new Set(r.highlights.flatMap((h) => h.skills))].map((s) => skillOf(s)!.label).slice(0, 8);
    return {
      id: r.id,
      title: r.title,
      headline: r.headline,
      org: org.name,
      location: org.location,
      start: r.start,
      end: r.end,
      current: r.current,
      summary: r.summary,
      impact: r.impact,
      highlights: r.highlights.map((h) => h.text),
      stack,
      projects: projectsForRole(r.id).map((p) => ({ name: p.name, href: projectHref(p) })),
    };
  });

  const skillViews: SkillView[] = [...rankedSkills]
    .sort((a, b) => Object.keys(groupLabels).indexOf(a.group) - Object.keys(groupLabels).indexOf(b.group) || b.weight - a.weight)
    .map((s) => ({ id: s.id, label: s.label, group: s.groupLabel, weight: s.weight, evidence: evidenceBySkill.get(s.id)! }));

  // What recruiters scan for first, then the rest by how much work backs each one.
  const lead = ["java", "python", "spring", "aws", "kafka", "react", "typescript", "postgres"].map((id) => skillOf(id)!.label);
  const stripSkills = [...new Set([...lead, ...rankedSkills.map((s) => s.label)])].slice(0, 22);

  return (
    <MotionRoot>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-lg focus:bg-fg focus:px-3 focus:py-2 focus:text-bg">
        Skip to content
      </a>
      <Hydrated />
      <ScrollProgress />

      <div className="mx-auto min-h-dvh max-w-6xl px-5 sm:px-8 lg:flex lg:justify-between lg:gap-12 lg:px-10">
        <Sidebar nowLabel={nowLabel} liveCount={liveProjects.length} />

        <main id="main" className="pb-28 lg:w-[54%] lg:py-20">
          <section id="about" aria-label="About" className="scroll-mt-16">
            <Reveal>
              <p className="text-sm font-medium text-accent">About</p>
              <ScrollWords text={person.about} className="mt-5 font-display text-[1.7rem] leading-[1.25] font-semibold tracking-tight sm:text-4xl sm:leading-[1.2]" />
            </Reveal>
            <Proof skills={stripSkills} />
          </section>

          <section id="impact" aria-label="Leadership at Saayam For All" className="mt-36 scroll-mt-16">
            <SectionHeader
              eyebrow="Leadership"
              title="The app told India to call *911.* I fixed that. Now I lead the team."
              intro="It was one of my first pull requests at Saayam For All, a volunteer nonprofit. Every number below opens the GitHub record it came from."
            />
            <Leadership />
          </section>

          <section id="work" aria-label="Selected work" className="mt-36 scroll-mt-16">
            <SectionHeader
              eyebrow="Selected work"
              title={`${projects.length} builds. *${liveProjects.length} are live,* so go try to break one.`}
              intro="Each card says what I built myself and who I built it with. Some run on free hosting and take a moment to wake up."
            />
            <Projects items={projectViews} />
          </section>

          <section id="approach" aria-label="How I build" className="mt-36 scroll-mt-16">
            <SectionHeader eyebrow="Approach" title="I don't take an AI's *word* for it." />
            <Principles items={principleViews} />
          </section>

          <section id="experience" aria-label="Experience" className="mt-36 scroll-mt-16">
            <SectionHeader eyebrow="Experience" title="50+ enterprise clients relied on it. It *stayed up.*" />
            <Experience roles={roleViews} />
            <Reveal className="mt-6">
              <a href={person.resume} download className="inline-flex min-h-10 items-center gap-2 text-sm font-medium underline-offset-4 hover:underline">
                <ArrowDownToLine className="size-4" /> Download the one-page resume
              </a>
            </Reveal>
          </section>

          <section id="skills" aria-label="Skills" className="mt-36 scroll-mt-16">
            <SectionHeader
              eyebrow="Skills"
              title="Pick a skill. I'll show you *where I used it.*"
            />
            <Reveal>
              <SkillGraph skills={skillViews} />
            </Reveal>
          </section>

          <section id="research" aria-label="Research" className="mt-36 scroll-mt-16">
            <SectionHeader eyebrow="Research" title="*38 times* fewer false alarms, and the fine print." intro="My master's thesis with its limits in plain sight, plus two published papers." />
            <Research />
          </section>

          <section id="shipping" aria-label="Recently shipped" className="mt-36 scroll-mt-16">
            <SectionHeader eyebrow="Shipping" title="What I pushed *lately.*" intro="Straight from GitHub, refreshed every hour." />
            <GitHubFeed profile={person.links.github} />
          </section>

          <section id="contact" aria-label="Contact" className="mt-36 scroll-mt-16">
            <ContactPanel />
          </section>

          <footer className="mt-16 text-sm text-faint">
            <p>
              Designed and built by {person.name} with Next.js, Tailwind, and Motion.{" "}
              <a href="https://github.com/sameernagar-hub/genfolio" target="_blank" rel="noreferrer" className="underline-offset-4 hover:text-fg hover:underline">
                Genfolio source
              </a>
              . Press <kbd className="rounded border border-line px-1 font-mono text-xs">⌘K</kbd> for shortcuts.
            </p>
          </footer>
        </main>
      </div>

      <AskBar />
      <Interview />
      <CommandPalette projects={projects.map(({ id, name, tagline, live, repo }) => ({ id, name, tagline, live, repo }))} />
      <ContactDialog />
    </MotionRoot>
  );
}
