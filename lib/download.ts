import { site } from "./site";

export interface DownloadableDataset {
  id: string;
  name: string;
  coverage: string;
  regions: string;
  updated: string;
  highlights: string[];
  sample: { label: string; value: string }[];
}

const cell = (v: string) => `"${v.replace(/"/g, '""')}"`;

// Builds a small demo extract, so the download button produces a real file.
export function downloadExtract(d: DownloadableDataset) {
  const rows = [
    ["section", "label", "value"],
    ["meta", "dataset", d.name],
    ["meta", "coverage", d.coverage],
    ["meta", "regions", d.regions],
    ["meta", "version", d.updated],
    ["meta", "citation", `${site.name} (2026), ${d.name}`],
    ...d.sample.map((s) => ["figure", s.label, s.value]),
    ...d.highlights.map((h) => ["field_group", h, "included in full dataset"]),
    ["note", "demo", "Portfolio demo extract. The full dataset is not included."],
  ];
  const csv = "﻿" + rows.map((r) => r.map(cell).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${d.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
