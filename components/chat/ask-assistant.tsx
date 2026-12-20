"use client";

import { Sparkles } from "lucide-react";
import { useChatStore } from "@/store/chat-store";
import { cn } from "@/lib/utils";

interface Props {
  payload: string;
  label: string;
  children: React.ReactNode;
  className?: string;
}

// Opens the chat and sends a postback, e.g. from a product page.
export function AskAssistant({ payload, label, children, className }: Props) {
  const setOpen = useChatStore((s) => s.setOpen);
  const send = useChatStore((s) => s.send);

  return (
    <button
      type="button"
      onClick={() => {
        setOpen(true);
        send({ payload, label });
      }}
      className={cn(
        "inline-flex items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline",
        className,
      )}
    >
      <Sparkles className="size-4" />
      {children}
    </button>
  );
}
