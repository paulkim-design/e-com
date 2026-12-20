"use client";

import { useState } from "react";
import { Check, Download } from "lucide-react";
import { downloadExtract, type DownloadableDataset } from "@/lib/download";
import { downloadsLeft, useAccountStore } from "@/store/account-store";
import { cn } from "@/lib/utils";

interface Props {
  dataset: DownloadableDataset;
  size?: "sm" | "lg";
  className?: string;
}

export function DownloadButton({ dataset, size = "sm", className }: Props) {
  const account = useAccountStore((s) => s.account);
  const logDownload = useAccountStore((s) => s.logDownload);
  const [done, setDone] = useState(false);
  const left = account ? downloadsLeft(account) : null;
  const blocked = left === 0;

  return (
    <button
      type="button"
      disabled={blocked}
      title={blocked ? "Monthly download limit reached" : undefined}
      onClick={() => {
        downloadExtract(dataset);
        logDownload(dataset.id, dataset.name);
        setDone(true);
        setTimeout(() => setDone(false), 2000);
      }}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full bg-primary font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50",
        size === "lg" ? "h-12 px-7 text-base" : "h-9 px-4 text-sm",
        className,
      )}
    >
      {done ? <Check className="size-4" /> : <Download className="size-4" />}
      {blocked ? "Limit reached" : done ? "Downloaded" : "Download"}
    </button>
  );
}
