import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PageHero, Section, Reveal, Loadable } from "@/components/common/kit";
import { useContent, IMG, fmtDate } from "@/lib/api";

function Facts() {
  const q = useContent("profile");
  const p = q.items[0];
  return (
    <Loadable q={q}>
      {p && (
        <div className="grid gap-px overflow-hidden rounded-lg border border-line/10 bg-line/10 sm:grid-cols-2 lg:grid-cols-4" data-testid="bio-facts">
          {[["Full name", p.full_name], ["Nicknames", p.nicknames.join(" · ")], ["Born", `${fmtDate(p.born)} · ${p.birthplace}`], ["Height", p.height],
            ["Batting", p.batting], ["Bowling", p.bowling], ["Role", p.role], ["Jersey", p.jersey],
            ["ODI debut", p.debuts.ODI], ["T20I debut", p.debuts.T20I], ["Test debut", p.debuts.Test], ["IPL debut", p.debuts.IPL],
            ["T20I retirement", p.retirements.T20I], ["Test retirement", p.retirements.Test], ["ODI status", p.retirements.ODI], ["Teams", p.teams.join(" · ")]].map(([k, v]) => (
            <div key={k} className="bg-base p-5"><p className="font-mono text-[10px] uppercase tracking-[0.25em] text-dim">{k}</p><p className="mt-2 text-sm">{v}</p></div>
          ))}
        </div>
      )}
    </Loadable>
  );
}

export default function Biography() {
  const sections = useContent("bio_sections");
  const family = useContent("family");
  const turning = useContent("timeline");
  return (
    <div data-testid="biography-page">
      <PageHero eyebrow="A documentary in chapters" title="The making of a king" subtitle="From a West Delhi academy to the most decorated career of his generation." image={IMG.portrait} tone="india" />
      <Section eyebrow="Profile" title="The file"><Facts /></Section>
      <Section eyebrow="The story" title="Chapters of a life in cricket">
        <Loadable q={sections}>
          <div className="space-y-16">
            {sections.items.map((s, i) => (
              <Reveal key={s.id}>
                <article className={`grid items-start gap-6 md:grid-cols-[160px_1fr] ${i % 2 ? "md:ml-24" : ""}`} data-testid={`bio-section-${s.id}`}>
                  <span className="display text-7xl text-line/10">{String(i + 1).padStart(2, "0")}</span>
                  <div><h3 className="display text-3xl">{s.title}</h3><p className="mt-4 max-w-3xl font-serif text-xl leading-relaxed text-ink/80 md:text-2xl">{s.body}</p></div>
                </article>
              </Reveal>
            ))}
          </div>
        </Loadable>
      </Section>
      <Section eyebrow="Family" title="The people behind 18">
        <p className="-mt-6 mb-8 max-w-2xl text-sm text-dim">Only widely published, public information is shown. Children's private details and images are intentionally omitted; public photos shared by adults link to their original sources.</p>
        <Loadable q={family}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {family.items.map((m) => (
              <div key={m.id} className="card-hover glass rounded-lg p-6" data-testid={`family-${m.id}`}>
                <p className="eyebrow">{m.relation}</p><p className="mt-3 font-display text-2xl uppercase">{m.name}</p><p className="mt-3 text-sm text-dim">{m.public_info}</p>
                {m.links?.length > 0 && <div className="mt-4 flex flex-col gap-2">{m.links.map((link) => <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-xs text-gold hover:underline">{link.label}<ExternalLink size={12} /></a>)}</div>}
              </div>
            ))}
          </div>
        </Loadable>
      </Section>
      <Section eyebrow="Turning points" title="Moments that changed everything">
        <Accordion type="single" collapsible className="glass rounded-lg px-6" data-testid="turning-points">
          {turning.items.slice(0, 12).map((t) => (
            <AccordionItem key={t.id} value={t.id} className="border-line/10">
              <AccordionTrigger data-testid={`turning-${t.id}`} className="text-left hover:no-underline"><span><span className="mr-4 font-mono text-gold">{t.year}</span><span className="font-display text-lg uppercase">{t.title}</span></span></AccordionTrigger>
              <AccordionContent className="text-dim">{t.summary} {t.story} <Link to={t.route} className="ml-2 text-gold underline-offset-4 hover:underline">Explore →</Link></AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Section>
    </div>
  );
}
