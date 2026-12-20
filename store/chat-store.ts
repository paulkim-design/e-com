import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { BotPayload, ChatContext, ChatRequest, ChatResponse, QuickReply } from "@/lib/chat/types";
import { downloadsThisMonth, useAccountStore } from "./account-store";

export type ChatMessage =
  | { id: string; role: "user"; text: string }
  | {
      id: string;
      role: "bot";
      payload: BotPayload;
      // NLU result, attached to the first message of each bot turn for the payload inspector.
      meta?: Pick<ChatResponse, "intent" | "confidence" | "entities">;
    };

interface SendInput {
  text?: string;
  payload?: string;
  // What the user bubble shows for a button press.
  label?: string;
}

interface ChatStore {
  open: boolean;
  typing: boolean;
  showPayloads: boolean;
  messages: ChatMessage[];
  quickReplies: QuickReply[];
  context: ChatContext;
  unread: number;
  setOpen: (open: boolean) => void;
  togglePayloads: () => void;
  send: (input: SendInput) => Promise<void>;
  reset: () => void;
}

const initial = {
  messages: [] as ChatMessage[],
  quickReplies: [] as QuickReply[],
  context: { fallbackCount: 0 } as ChatContext,
  unread: 0,
  typing: false,
};

const uid = () => Math.random().toString(36).slice(2, 10);
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Human-ish typing time: longer messages take longer, within limits.
function typingDelay(p: BotPayload) {
  if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return 150;
  const length = p.type === "text" ? p.text.length : 80;
  return Math.min(450 + length * 9, 1600);
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      ...initial,
      open: false,
      showPayloads: false,

      setOpen: (open) => set(open ? { open, unread: 0 } : { open }),
      togglePayloads: () => set((s) => ({ showPayloads: !s.showPayloads })),
      reset: () => set(initial),

      send: async ({ text, payload, label }) => {
        if (get().typing) return;
        const shown = (label ?? text)?.trim();
        if (shown) set((s) => ({ messages: [...s.messages, { id: uid(), role: "user", text: shown }] }));
        set({ quickReplies: [], typing: true });

        const { account: a, signedIn } = useAccountStore.getState();
        const account =
          a && signedIn
            ? {
                name: a.name,
                plan: a.plan,
                billing: a.billing,
                status: a.status,
                trialEndsAt: a.trialEndsAt,
                periodEndsAt: a.periodEndsAt,
                downloadsThisMonth: downloadsThisMonth(a),
              }
            : null;
        const body: ChatRequest = { text, payload, context: get().context, account };

        let data: ChatResponse;
        try {
          const res = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          data = await res.json();
        } catch {
          set((s) => ({
            typing: false,
            messages: [
              ...s.messages,
              { id: uid(), role: "bot", payload: { type: "text", text: "I'm having trouble connecting right now. Please try again in a moment." } },
            ],
            quickReplies: [{ label: "Try again", payload: "MENU" }],
          }));
          return;
        }

        // Deliver the turn message by message, with a typing indicator in between.
        for (const [i, p] of data.messages.entries()) {
          await wait(typingDelay(p));
          const meta = i === 0 ? { intent: data.intent, confidence: data.confidence, entities: data.entities } : undefined;
          set((s) => ({
            messages: [...s.messages, { id: uid(), role: "bot", payload: p, meta }],
            unread: s.open ? 0 : s.unread + 1,
          }));
        }
        set({ typing: false, quickReplies: data.quickReplies, context: data.context });
      },
    }),
    {
      name: "chat",
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ messages, quickReplies, context, showPayloads }) => ({
        messages,
        quickReplies,
        context,
        showPayloads,
      }),
    },
  ),
);
