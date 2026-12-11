import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, MapPin } from "lucide-react";
import { searchAddress } from "@/lib/server-fns";

// A market box backed by real Google Maps place search: you can only pick a place that exists.
export default function AddressSearch({ value, onChange, label = "Market", placeholder = "Start typing a city or address" }) {
  const search = useServerFn(searchAddress);
  const [query, setQuery] = useState(value || "");
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const latest = useRef(0);
  const box = useRef(null);

  useEffect(() => {
    setQuery(value || "");
  }, [value]);

  useEffect(() => {
    const text = query.trim();
    if (text.length < 3 || text === value) {
      setSuggestions([]);
      return;
    }

    const ticket = latest.current + 1;
    latest.current = ticket;
    setBusy(true);

    const timer = setTimeout(async () => {
      try {
        const result = await search({ data: { query: text } });
        if (latest.current !== ticket) return;
        setSuggestions(result.suggestions || []);
        setOpen(true);
      } catch {
        if (latest.current === ticket) setSuggestions([]);
      } finally {
        if (latest.current === ticket) setBusy(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query, value]);

  useEffect(() => {
    function outside(event) {
      if (box.current && !box.current.contains(event.target)) setOpen(false);
    }
    document.addEventListener("mousedown", outside);
    return () => document.removeEventListener("mousedown", outside);
  }, []);

  function pick(suggestion) {
    setQuery(suggestion.label);
    setSuggestions([]);
    setOpen(false);
    onChange(suggestion.label);
  }

  return (
    <div className="relative" ref={box}>
      <span className="label-xs">{label}</span>
      <div className="relative mt-1.5">
        <input
          className="w-full rounded-full border border-input bg-black/40 px-4 py-2.5 pr-10 text-[14px] text-foreground placeholder:text-foreground/40 focus:border-signal/70 focus:outline-none focus:ring-2 focus:ring-signal/15"
          placeholder={placeholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
          }}
        />
        {busy ? <Loader2 className="absolute right-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 animate-spin text-muted-foreground" /> : null}
      </div>

      {open && suggestions.length ? (
        <ul className="absolute z-30 mt-1 w-full overflow-hidden rounded-xl border border-border bg-popover shadow-xl">
          {suggestions.map((suggestion) => (
            <li key={suggestion.place_id || suggestion.label}>
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => pick(suggestion)}
                className="flex w-full items-start gap-2 px-4 py-2.5 text-left transition-colors hover:bg-accent"
              >
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal" />
                <span className="min-w-0">
                  <span className="block truncate text-[13px] text-foreground">{suggestion.main}</span>
                  {suggestion.secondary ? (
                    <span className="block truncate text-[11px] text-muted-foreground">{suggestion.secondary}</span>
                  ) : null}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}