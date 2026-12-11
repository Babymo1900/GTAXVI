export default function StatStrip({ items }) {
  return (
    <div className="grid grid-cols-2 divide-border/70 rounded-xl border border-border bg-card sm:grid-cols-4 sm:divide-x">
      {items.map((item) => (
        <div key={item.label} className="px-4 py-4 sm:px-5 sm:py-5">
          <p className="label-xs">{item.label}</p>
          <p className="num mt-2 text-[22px] leading-none tracking-tight text-foreground">{item.value}</p>
          {item.note ? <p className="mt-1.5 text-[11px] text-muted-foreground">{item.note}</p> : null}
        </div>
      ))}
    </div>
  );
}