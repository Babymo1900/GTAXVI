export default function BriefSection({ index, title, hint, children }) {
  return (
    <section className="grid gap-5 border-t border-border/70 pt-7 sm:grid-cols-[160px_1fr] sm:gap-8">
      <div>
        <p className="label-xs">{index}</p>
        <h2 className="mt-1.5 font-display text-[19px] leading-tight tracking-tight">{title}</h2>
        {hint ? <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">{hint}</p> : null}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}