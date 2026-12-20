"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { useAccountStore } from "@/store/account-store";
import { LogoMark } from "@/components/logo";

export default function LoginPage() {
  const router = useRouter();
  const { signIn, signInDemo } = useAccountStore();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (signIn(email)) router.push("/library");
    else setError("We couldn't find a subscription for this email.");
  };

  return (
    <div className="mx-auto flex max-w-sm flex-col items-center px-4 pt-20 text-center">
      <LogoMark className="size-12" />
      <h1 className="mt-6 font-display text-4xl">Welcome back</h1>
      <p className="mt-2 text-muted-foreground">Sign in to open your data library.</p>

      <form onSubmit={submit} noValidate className="mt-8 w-full space-y-3 text-left">
        <label htmlFor="login-email" className="text-sm">
          Email
        </label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
          placeholder="you@example.com"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "login-error" : undefined}
          className="h-11 w-full rounded-xl border bg-card px-4 text-sm focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:outline-none aria-invalid:border-destructive"
        />
        {error && (
          <p id="login-error" role="alert" className="text-xs text-destructive">
            {error}{" "}
            <Link href="/subscribe" className="font-medium underline underline-offset-2">
              Start a free trial
            </Link>
          </p>
        )}
        <button
          type="submit"
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Continue <ArrowRight className="size-4" />
        </button>
      </form>

      <div className="my-6 flex w-full items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
      </div>

      <button
        type="button"
        onClick={() => {
          signInDemo();
          router.push("/library");
        }}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border bg-card text-sm font-medium hover:bg-muted"
      >
        <Sparkles className="size-4 text-primary" /> Explore with a demo account
      </button>
      <p className="mt-3 text-xs text-muted-foreground">Opens a Professional account with sample download history.</p>
    </div>
  );
}
