"use client";
import { useState, useRef } from "react";

const DEMO_DATA = {
  incident_name: "Northern California Atmospheric River Flood",
  incident_type: "flood",
  region: "CA — Sonoma, Napa, Trinity, Mendocino counties",
  situation_text: `An intense atmospheric river event is producing catastrophic flooding across Northern California.
Heavy rainfall totaling 8-12 inches over 48 hours has overwhelmed river systems.
The Russian River near Guerneville is at 38 feet (flood stage: 32 feet) and still rising.
Multiple neighborhoods in Guerneville, Monte Rio, and Duncan Mills are under mandatory evacuation.
Eastside Road and Highway 116 westbound are flooded and impassable. Highway 1 near Jenner is closed due to mudslide.
Napa County reports flooding in American Canyon and portions of the Napa Valley floor.
Power outages affect approximately 45,000 customers across Sonoma and Napa counties.
Three community shelters activated: Sonoma County Fairgrounds (capacity 800), Windsor High School (capacity 400), Napa Valley College (capacity 600).
Current shelter occupancy is at 60%. Road closures are limiting access to vulnerable communities in the Guerneville basin.
Debris flows reported on several tributary roads in Trinity and Mendocino counties.
Infrastructure damage includes two bridge closures on county roads and multiple downed power lines.`,
};

interface Props {
  onResult: (data: unknown) => void;
  onLoading: (loading: boolean) => void;
  loading: boolean;
}

export default function IncidentForm({ onResult, onLoading, loading }: Props) {
  const [form, setForm] = useState({
    incident_name: "",
    incident_type: "flood",
    region: "",
    situation_text: "",
    whatif_note: "",
  });
  const [files, setFiles] = useState<{ pdf?: File; csv?: File; image?: File }>({});
  const [error, setError] = useState("");

  const pdfRef = useRef<HTMLInputElement>(null);
  const csvRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLInputElement>(null);

  const loadDemo = () => {
    setForm((f) => ({ ...f, ...DEMO_DATA }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    onLoading(true);

    const fd = new FormData();
    fd.append("incident_name", form.incident_name);
    fd.append("incident_type", form.incident_type);
    fd.append("situation_text", form.situation_text);
    fd.append("region", form.region);
    fd.append("whatif_note", form.whatif_note);
    if (files.pdf) fd.append("pdf_file", files.pdf);
    if (files.csv) fd.append("csv_file", files.csv);
    if (files.image) fd.append("image_file", files.image);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const res = await fetch(`${apiUrl}/analyze`, { method: "POST", body: fd });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Server error");
      }
      const data = await res.json();
      onResult(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      onLoading(false);
    }
  };

  const inputClass =
    "w-full bg-[#0a0f1e] border border-[#1e2d4a] rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-orange-500 placeholder-slate-500";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {/* Demo button */}
      <button
        type="button"
        onClick={loadDemo}
        className="w-full py-2 text-sm font-semibold text-orange-400 border border-orange-500/40 rounded-lg hover:bg-orange-500/10 transition"
      >
        Load Demo Scenario (CA Flood)
      </button>

      <div>
        <label className="block text-xs text-slate-400 mb-1">Incident Name</label>
        <input
          className={inputClass}
          placeholder="e.g. Northern California Flood"
          value={form.incident_name}
          onChange={(e) => setForm((f) => ({ ...f, incident_name: e.target.value }))}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Incident Type</label>
          <select
            className={inputClass}
            value={form.incident_type}
            onChange={(e) => setForm((f) => ({ ...f, incident_type: e.target.value }))}
          >
            <option value="flood">Flood</option>
            <option value="wildfire">Wildfire</option>
            <option value="earthquake">Earthquake</option>
            <option value="hurricane">Hurricane</option>
            <option value="tornado">Tornado</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Region / Counties</label>
          <input
            className={inputClass}
            placeholder="e.g. Sonoma, Napa, CA"
            value={form.region}
            onChange={(e) => setForm((f) => ({ ...f, region: e.target.value }))}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs text-slate-400 mb-1">Situation Report</label>
        <textarea
          className={inputClass + " resize-none h-36"}
          placeholder="Describe the current situation, hazards, and known impacts..."
          value={form.situation_text}
          onChange={(e) => setForm((f) => ({ ...f, situation_text: e.target.value }))}
          required
        />
      </div>

      {/* File uploads */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "PDF Report", ref: pdfRef, key: "pdf" as const, accept: ".pdf" },
          { label: "CSV Data", ref: csvRef, key: "csv" as const, accept: ".csv" },
          { label: "Map / Image", ref: imgRef, key: "image" as const, accept: "image/*" },
        ].map(({ label, ref, key, accept }) => (
          <div key={key}>
            <label className="block text-xs text-slate-400 mb-1">{label}</label>
            <button
              type="button"
              onClick={() => ref.current?.click()}
              className="w-full py-2 px-2 text-xs border border-dashed border-[#1e2d4a] rounded-lg text-slate-400 hover:border-orange-500/50 hover:text-orange-400 transition truncate"
            >
              {files[key] ? files[key]!.name : "+ Upload"}
            </button>
            <input
              ref={ref}
              type="file"
              accept={accept}
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setFiles((prev) => ({ ...prev, [key]: f }));
              }}
            />
          </div>
        ))}
      </div>

      {/* What-if scenario */}
      <div>
        <label className="block text-xs text-slate-400 mb-1">
          What-If Scenario <span className="text-slate-500">(optional — replan adjustment)</span>
        </label>
        <input
          className={inputClass}
          placeholder="e.g. Highway 101 is now also closed, shelter at Fairgrounds is full"
          value={form.whatif_note}
          onChange={(e) => setForm((f) => ({ ...f, whatif_note: e.target.value }))}
        />
      </div>

      {error && (
        <div className="text-red-400 text-xs bg-red-900/20 border border-red-800 rounded-lg p-3">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 font-bold text-sm rounded-lg bg-orange-500 hover:bg-orange-600 text-white transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? "Analyzing..." : "Run Analysis"}
      </button>
    </form>
  );
}
