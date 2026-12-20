"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  source: string;
  tone?: "default" | "inverted";
  className?: string;
}

export function NewsletterForm({ source, tone = "default", className }: Props) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const inverted = tone === "inverted";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setState("done");
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Something went wrong. Please try again.");
      setState("error");
    }
  };

  if (state === "done") {
    return (
      <p role="status" className={cn("flex items-start gap-2 text-sm", className)}>
        <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
        <span>
          Almost done. We sent a confirmation link to <strong className="font-medium">{email}</strong>.
        </span>
      </p>
    );
  }

  return (
    <form onSubmit={submit} className={cn("space-y-2", className)} noValidate>
      <div
        className={cn(
          "flex items-center gap-2 rounded-full border p-1.5 pl-5 focus-within:ring-[3px]",
          inverted
            ? "border-primary-foreground/25 bg-primary-foreground/10 focus-within:ring-primary-foreground/25"
            : "bg-card focus-within:ring-ring/30",
        )}
      >
        <label htmlFor={`newsletter-${source}`} className="sr-only">
          Email address
        </label>
        <input
          id={`newsletter-${source}`}
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state === "error") setState("idle");
          }}
          placeholder="you@example.com"
          aria-invalid={state === "error"}
          aria-describedby={state === "error" ? `newsletter-${source}-error` : undefined}
          className={cn(
            "h-10 min-w-0 flex-1 bg-transparent text-sm focus:outline-none",
            inverted ? "placeholder:text-primary-foreground/60" : "placeholder:text-muted-foreground",
          )}
        />
        <button
          type="submit"
          disabled={state === "sending"}
          className={cn(
            "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-5 text-sm font-medium transition-colors disabled:opacity-60",
            inverted
              ? "bg-primary-foreground text-primary hover:bg-primary-foreground/90"
              : "bg-primary text-primary-foreground hover:bg-primary/90",
          )}
        >
          {state === "sending" ? <Loader2 className="size-4 animate-spin" /> : null}
          Subscribe
          {state !== "sending" && <ArrowRight className="size-4" />}
        </button>
      </div>
      {state === "error" && (
        <p id={`newsletter-${source}-error`} role="alert" className="px-5 text-xs text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}
