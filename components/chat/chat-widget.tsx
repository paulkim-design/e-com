"use client";

import { useEffect, useRef, useState } from "react";
import { Braces, MessageCircle, RotateCcw, SendHorizontal, X } from "lucide-react";
import { site } from "@/lib/site";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";
import { useChatStore } from "@/store/chat-store";
import { LogoMark } from "../logo";
import { Message, TypingIndicator } from "./chat-messages";

const TEASER_KEY = "chat-teaser-dismissed";

export function ChatWidget() {
  const { open, typing, messages, quickReplies, unread, showPayloads, setOpen, send, reset, togglePayloads } =
    useChatStore();
  const mounted = useMounted();
  const [draft, setDraft] = useState("");
  const [teaser, setTeaser] = useState(false);
  const panelRef = useRef<HTMLDialogElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Open and close the native popover from store state, so other components can open the chat.
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const isOpen = panel.matches(":popover-open");
    if (open && !isOpen) {
      panel.showPopover();
      inputRef.current?.focus();
    } else if (!open && isOpen) {
      panel.hidePopover();
    }
  }, [open]);

  // Greet on first open.
  useEffect(() => {
    if (open && messages.length === 0 && !typing) send({ payload: "WELCOME" });
  }, [open, messages.length, typing, send]);

  // Keep the newest message in view.
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTo({ top: log.scrollHeight, behavior: "smooth" });
  }, [messages, typing, quickReplies]);

  // Proactive nudge, once per session, like most store chat widgets.
  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem(TEASER_KEY) === "1";
    } catch {}
    if (dismissed) return;
    const t = setTimeout(() => setTeaser(true), 6000);
    return () => clearTimeout(t);
  }, []);

  const dismissTeaser = () => {
    setTeaser(false);
    try {
      sessionStorage.setItem(TEASER_KEY, "1");
    } catch {}
  };

  const toggle = () => {
    dismissTeaser();
    setOpen(!open);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || typing) return;
    setDraft("");
    send({ text });
  };

  return (
    <>
      {teaser && !open && (
        <div className="fixed right-4 bottom-22 z-40 flex max-w-64 items-start gap-2 rounded-2xl rounded-br-md border bg-card p-3 text-sm shadow-lg animate-in fade-in slide-in-from-bottom-2 motion-reduce:animate-none">
          <button type="button" className="text-left" onClick={toggle}>
            Questions about plans or datasets? Ask me anything.
          </button>
          <button
            type="button"
            onClick={dismissTeaser}
            className="-mt-1 -mr-1 rounded-full p-1 text-muted-foreground hover:bg-muted"
            aria-label="Dismiss"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="chat-panel"
        aria-label={open ? "Close chat" : unread > 0 ? `Open chat, ${unread} new messages` : "Open chat"}
        className="fixed right-4 bottom-4 z-40 inline-flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_10px_30px_-8px_oklch(0.3_0.07_158/0.6)] transition-transform hover:scale-105 active:scale-95 motion-reduce:transition-none"
      >
        {open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
        {!open && unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full bg-destructive text-[11px] font-semibold text-white">
            {unread}
          </span>
        )}
      </button>

      <dialog
        id="chat-panel"
        ref={panelRef}
        popover="manual"
        aria-labelledby="chat-title"
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        className="chat-panel z-50 h-[min(640px,calc(100dvh-7rem))] w-[min(400px,calc(100vw-1rem))] flex-col overflow-hidden rounded-2xl border bg-card p-0 text-card-foreground shadow-2xl max-[480px]:w-auto"
      >
        <header className="flex items-center gap-3 border-b px-4 py-3">
          <div className="relative">
            <LogoMark className="size-9" />
            <span className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-card bg-emerald-500" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 id="chat-title" className="text-sm font-semibold">
              {site.assistantName} · {site.name}
            </h2>
            <p className="text-xs text-muted-foreground">Usually replies instantly</p>
          </div>
          <button
            type="button"
            onClick={togglePayloads}
            aria-pressed={mounted && showPayloads}
            title="Show intents and raw payloads"
            className={cn(
              "rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground",
              mounted && showPayloads && "bg-accent text-accent-foreground",
            )}
          >
            <Braces className="size-4" />
            <span className="sr-only">Show payloads</span>
          </button>
          <button
            type="button"
            onClick={reset}
            title="Restart conversation"
            className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <RotateCcw className="size-4" />
            <span className="sr-only">Restart conversation</span>
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
            <span className="sr-only">Close chat</span>
          </button>
        </header>

        <div
          ref={logRef}
          role="log"
          aria-live="polite"
          aria-label="Conversation"
          className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4"
        >
          {mounted &&
            messages.map((m) => <Message key={m.id} message={m} showPayloads={showPayloads} />)}
          {typing && <TypingIndicator />}
          {mounted && !typing && quickReplies.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {quickReplies.map((q) => (
                <button
                  key={q.payload}
                  type="button"
                  onClick={() => send({ payload: q.payload, label: q.label })}
                  className="rounded-full border border-primary/30 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  {q.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={submit} className="border-t p-3">
          <div className="flex items-center gap-2 rounded-full border bg-background pr-1.5 pl-4 focus-within:ring-[3px] focus-within:ring-ring/30">
            <label htmlFor="chat-input" className="sr-only">
              Message
            </label>
            <input
              id="chat-input"
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask about plans, datasets, licences…"
              autoComplete="off"
              maxLength={500}
              className="h-11 flex-1 bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none"
            />
            <button
              type="submit"
              disabled={!draft.trim() || typing}
              className="inline-flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:opacity-40"
            >
              <SendHorizontal className="size-4" />
              <span className="sr-only">Send</span>
            </button>
          </div>
          <p className="mt-2 px-2 text-center text-[11px] text-muted-foreground">
            Scripted demo assistant. Try “Which plan is best for a student?”
          </p>
        </form>
      </dialog>
    </>
  );
}
