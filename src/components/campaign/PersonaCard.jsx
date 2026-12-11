import Panel from "@/components/Panel";

function Block({ label, children }) {
  if (!children) return null;
  return (
    <div>
      <p className="label-xs">{label}</p>
      <p className="mt-1 text-[13px] leading-relaxed text-foreground/85">{children}</p>
    </div>
  );
}

export default function PersonaCard({ persona }) {
  if (!persona) return null;
  const facts = [persona.occupation, persona.income_band, persona.life_stage].filter(Boolean);

  return (
    <Panel title="The persona" meta="Built from the brief and the market you named." bodyClassName="space-y-5 px-5 py-5">
      <div>
        <p className="font-display text-[24px] leading-tight tracking-tight">
          {persona.name}
          {persona.age ? `, ${persona.age}` : ""}
        </p>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{persona.headline}</p>
      </div>

      {facts.length ? (
        <div className="flex flex-wrap gap-1.5">
          {facts.map((fact) => (
            <span key={fact} className="rounded-md bg-secondary px-2 py-1 text-[11px] text-secondary-foreground">
              {fact}
            </span>
          ))}
        </div>
      ) : null}

      <div className="space-y-4 border-t border-border/70 pt-4">
        <Block label="What moves them">{persona.motivations}</Block>
        <Block label="What stops them">{persona.objections}</Block>
        <Block label="Media habits">{persona.media_habits}</Block>
        <Block label="How they buy">{persona.shopping_behavior}</Block>
        <Block label="A day in their life">{persona.day_in_life}</Block>
      </div>
    </Panel>
  );
}