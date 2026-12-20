# Fibre Ledger

A portfolio demo of a subscription service for sustainable fashion datasets. It is built with Next.js 15, Tailwind CSS 4 and Zustand, and includes a members' library, a newsletter sign-up and a scripted support chatbot.

## Run it

```bash
npm install
npm run dev
```

The dataset catalog (names, descriptions, images) is read from Stripe when `STRIPE_SECRET_KEY` is set in `.env`. Without it, the site falls back to a local copy of the catalog in `lib/catalog.ts`.

## Subscription model

- **Plans:** Student, Professional and Team, each with a 14-day free trial. Prices, features, the comparison table and the FAQ all live in `lib/plans.ts`.
- **Sign-up:** `/subscribe` creates a trial account. It's a simulation: the account is stored in the browser (`store/account-store.ts`), and no payment details are collected.
- **Members' library:** `/library` shows every dataset with a Download button (it produces a small demo CSV), download limits per plan, recent downloads, plan changes, cancellation and reactivation.
- **Sign-in:** `/login` signs you back in with the email you used, or opens a demo Professional account.
- **Dataset pages:** they show a trial offer to visitors and a download panel to members.

To make this real, replace the account store with an auth provider and Stripe Billing subscriptions.

## Newsletter

"The Monthly Thread" sign-up appears on the home page, in the footer, as a checkbox during sign-up and inside the chatbot. Everything posts to `/api/newsletter`, which validates the email and calls a stub in `lib/newsletter.ts`. Connect that stub to Mailchimp, Resend, Brevo or a similar service when going live.

## Chatbot

The assistant ("Mira") does not call an AI model. It works like a classic intent-based bot:

1. The widget (`components/chat/chat-widget.tsx`) posts `{ text | payload, context, account }` to `/api/chat`.
2. The engine (`lib/chat/engine.ts`) matches the message to an intent by phrases and keywords, and pulls out entities: topic, dataset and email.
3. It returns a list of rich payloads (`text`, `product_cards`, `product_facts`, `plan_cards`, `account_status`, `handoff`, `link`), plus quick replies and the updated context.
4. The widget shows the messages one after another with a typing indicator.

All the copy and intents live in `lib/chat/payloads.ts`. Prices in the bot's answers are read from `lib/plans.ts`, so they always match the pricing page.

Things to try:

- "How much does it cost?" and the follow-up buttons
- "I'm a student writing my thesis"
- "Can I use it for client work?"
- "Anything on water?", then "what's inside the dyeing data?"
- "Do you have a newsletter?", then an email address
- "My subscription", signed out and signed in
- Two messages it can't understand in a row, which hands you over to a human

The `{ }` button in the chat header shows the intent, confidence score, entities and raw JSON payload of every bot message. It's useful for explaining how the bot works in the case study.

## Structure

- `lib/catalog.ts`: datasets from Stripe, enriched with demo metadata
- `lib/plans.ts`: plans, comparison table and FAQ
- `lib/chat/`: chatbot types, payloads and engine
- `store/`: account (localStorage) and chat (sessionStorage) state
- `lib/site.ts`: brand name, assistant name, newsletter name and support email
