export default function Panel({ title, meta, action, children, className = "", bodyClassName = "" }) {
  return (
    <section className={`overflow-hidden rounded-xl border border-border bg-card ${className}`}>
      {title ? (
        <div className="flex items-start justify-between gap-3 border-b border-border/70 px-5 py-4">
          <div className="min-w-0">
            <h2 className="font-display text-[19px] leading-tight tracking-tight">{title}</h2>
            {meta ? <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{meta}</p> : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      ) : null}
      <div className={bodyClassName || "px-5 py-4"}>{children}</div>
    </section>
  );
}