import { useRef, useState } from "react";
import { FileText, Loader2, Upload, X } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function BriefUpload({ file, onChange }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pick(event) {
    const chosen = event.target.files?.[0];
    event.target.value = "";
    if (!chosen) return;

    if (!chosen.name.toLowerCase().endsWith(".md")) {
      setError("That has to be a .md file.");
      return;
    }

    setError("");
    setBusy(true);
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file: chosen });
      onChange({ brief_file_uri: file_uri, brief_file_name: chosen.name });
    } catch (err) {
      setError(err?.message || "The file could not be uploaded. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <p className="label-xs">Research pack</p>
      <h2 className="mt-1.5 font-display text-[19px] leading-tight tracking-tight">The markdown the agent reads</h2>
      <p className="mt-1.5 max-w-md text-[11px] leading-relaxed text-muted-foreground">
        Upload the audience research as a .md file. It is saved with the brief (stored privately) and sent to the agent when you press Next.
      </p>

      {file?.brief_file_uri ? (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-border bg-black/30 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <FileText className="h-4 w-4 shrink-0 text-signal" />
            <div className="min-w-0">
              <p className="truncate text-[13px] text-foreground">{file.brief_file_name || "Research pack"}</p>
              <p className="text-[11px] text-muted-foreground">Markdown · stored privately</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onChange({ brief_file_uri: "", brief_file_name: "" })}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border px-3 py-1.5 text-[11px] text-muted-foreground transition-colors hover:border-destructive hover:text-destructive"
          >
            <X className="h-3 w-3" /> Remove
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="mt-4 flex w-full flex-col items-center gap-1.5 rounded-xl border border-dashed border-border px-5 py-8 text-[13px] text-foreground transition-colors hover:border-signal/60 hover:text-signal disabled:cursor-wait"
        >
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" />}
          <span>{busy ? "Uploading the pack" : "Choose a .md file"}</span>
          <span className="text-[11px] text-muted-foreground">Markdown only · stored privately</span>
        </button>
      )}

      <input ref={inputRef} type="file" accept=".md,text/markdown" className="hidden" onChange={pick} />
      {error ? <p className="mt-2 text-[11px] font-medium text-destructive">{error}</p> : null}
    </section>
  );
}