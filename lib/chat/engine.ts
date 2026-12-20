import { site } from "@/lib/site";
import { topicLabels, type Product, type Topic } from "@/lib/catalog";
import { getPlan, plans, TRIAL_DAYS } from "@/lib/plans";
import { EMAIL, subscribeToNewsletter } from "@/lib/newsletter";
import { copy, intents, menu, planReplies, productKeywords, topicKeywords, topicReplies } from "./payloads";
import type {
  AccountSnapshot,
  BotPayload,
  ChatContext,
  ChatRequest,
  ChatResponse,
  ProductSummary,
  QuickReply,
} from "./types";

const CONFIDENCE_THRESHOLD = 0.3;
const EMAIL_IN_TEXT = /[^\s@<>()"',;]+@[^\s@<>()"',;]+\.[a-z]{2,}/i;

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^\p{L}\p{N}'₂\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hasKeyword(text: string, words: string[], keyword: string) {
  return keyword.includes(" ") || keyword.includes("-")
    ? text.includes(keyword)
    : words.some((w) => w === keyword || (keyword.length > 3 && w.startsWith(keyword)));
}

function pick<T>(list: T[]) {
  return list[Math.floor(Math.random() * list.length)];
}

function shortName(name: string) {
  return name.split(/\s[–-]\s/)[0];
}

function summarize(p: Product): ProductSummary {
  return { id: p.id, name: p.name, image: p.image, topic: topicLabels[p.topic], formats: p.formats, updated: p.updated };
}

const day = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));

interface Nlu {
  intent: string;
  confidence: number;
  topic?: Topic;
  productId?: string;
  email?: string;
}

function understand(raw: string): Nlu {
  const text = normalize(raw);
  const words = text.split(" ");
  const email = raw.match(EMAIL_IN_TEXT)?.[0];

  const topic = (Object.keys(topicKeywords) as Topic[]).find((t) =>
    topicKeywords[t].some((k) => hasKeyword(text, words, k)),
  );

  // The product with the most keyword hits wins.
  let productId: string | undefined;
  let bestHits = 0;
  for (const [id, keys] of Object.entries(productKeywords)) {
    const hits = keys.filter((k) => hasKeyword(text, words, k)).length;
    if (hits > bestHits) {
      bestHits = hits;
      productId = id;
    }
  }

  let best = { id: "fallback", score: 0 };
  for (const intent of intents) {
    let score = 0;
    for (const phrase of intent.phrases) if (text.includes(phrase)) score += 0.6;
    for (const k of intent.keywords) if (hasKeyword(text, words, k)) score += 0.3;
    // Short messages that hit a keyword are usually exactly that intent.
    if (score > 0 && words.length <= 3) score += 0.15;
    if (score > best.score) best = { id: intent.id, score };
  }

  let intent = best.id;
  let confidence = Math.min(best.score, 0.99);

  if (confidence < CONFIDENCE_THRESHOLD && (productId || topic)) {
    // "anything on water?" -> no intent keyword, but a clear entity.
    intent = productId ? "product_info" : "topic";
    confidence = 0.7;
  }

  if (confidence < CONFIDENCE_THRESHOLD) intent = "fallback";
  return { intent, confidence: Number(confidence.toFixed(2)), topic, productId, email };
}

// Button postbacks skip NLU: they map straight to an intent with full confidence.
function fromPostback(payload: string): Nlu {
  const [kind, value] = payload.split(":");
  switch (kind) {
    case "TOPIC":
      return { intent: "topic", confidence: 1, topic: value as Topic };
    case "PRODUCT":
      return { intent: "product_info", confidence: 1, productId: value };
    default:
      return { intent: kind.toLowerCase(), confidence: 1 };
  }
}

function accountFacts(a: AccountSnapshot) {
  const plan = getPlan(a.plan)!;
  const facts = [{ label: "Plan", value: `${plan.name}, billed ${a.billing}` }];
  if (a.status === "trialing") facts.push({ label: "Trial ends", value: day(a.trialEndsAt) });
  if (a.status === "active") facts.push({ label: "Next payment", value: day(a.periodEndsAt) });
  if (a.status === "canceled") facts.push({ label: "Access until", value: day(a.periodEndsAt) });
  facts.push({
    label: "Downloads this month",
    value: plan.downloadLimit ? `${a.downloadsThisMonth} of ${plan.downloadLimit}` : `${a.downloadsThisMonth}, unlimited`,
  });
  facts.push({ label: "Licence", value: plan.licence });
  return facts;
}

export async function respond(req: ChatRequest, products: Product[]): Promise<ChatResponse> {
  const ctx: ChatContext = { ...req.context, fallbackCount: req.context?.fallbackCount ?? 0 };
  let nlu = req.payload ? fromPostback(req.payload) : understand(req.text ?? "");

  // Slot filling: we asked for an email on the previous turn.
  const awaitingEmail = ctx.awaiting === "email";
  ctx.awaiting = undefined;
  if (awaitingEmail && req.text) {
    if (nlu.email) nlu = { intent: "newsletter_signup", confidence: 0.95, email: nlu.email };
    else if (nlu.intent === "fallback" && req.text.includes("@")) nlu = { intent: "newsletter_invalid", confidence: 0.9 };
  } else if (nlu.email && nlu.intent === "newsletter") {
    // "Sign me up for the newsletter, jo@example.com" in one message.
    nlu = { ...nlu, intent: "newsletter_signup" };
  }

  // Follow-ups like "what's inside?" refer to the last product discussed.
  const productId = nlu.productId ?? ctx.lastProductId;
  const product = products.find((p) => p.id === productId);
  const account = req.account;

  const messages: BotPayload[] = [];
  let quickReplies: QuickReply[] = [];
  const say = (text: string) => messages.push({ type: "text", text });
  const redirect = (payload: string) => respond({ ...req, text: undefined, payload, context: ctx }, products);

  switch (nlu.intent) {
    case "welcome":
      say(account ? `Welcome back, ${account.name.split(" ")[0]}! How can I help today?` : pick(copy.welcome));
      quickReplies = account
        ? [
            { label: "My subscription", payload: "ACCOUNT" },
            { label: "Recommend a dataset", payload: "RECOMMEND" },
            { label: "Newsletter", payload: "NEWSLETTER" },
          ]
        : menu;
      break;

    case "greeting":
      say(pick(copy.greeting));
      quickReplies = menu;
      break;

    case "identity":
      say(pick(copy.identity));
      quickReplies = menu;
      break;

    case "capabilities":
      say(pick(copy.capabilities));
      quickReplies = [...menu, { label: "Talk to a human", payload: "HUMAN" }];
      break;

    case "recommend":
      if (nlu.topic) return redirect(`TOPIC:${nlu.topic}`);
      say(pick(copy.recommendAsk));
      quickReplies = topicReplies;
      break;

    case "catalog":
      say(pick(copy.catalog));
      messages.push({ type: "product_cards", products: products.map(summarize) });
      quickReplies = topicReplies;
      break;

    case "topic": {
      const topic = nlu.topic as Topic;
      const matches = products.filter((p) => p.topic === topic);
      ctx.lastTopic = topic;
      if (matches.length === 0) {
        say("We don't have a dataset on that yet, but here is everything in the library.");
        messages.push({ type: "product_cards", products: products.map(summarize) });
        break;
      }
      say(
        matches.length === 1
          ? `For ${topicLabels[topic].toLowerCase()}, this is the one I'd pick. It's included in every plan:`
          : `For ${topicLabels[topic].toLowerCase()}, the library has ${matches.length} datasets, all included in every plan:`,
      );
      messages.push({ type: "product_cards", products: matches.map(summarize) });
      if (matches.length === 1) ctx.lastProductId = matches[0].id;
      quickReplies = [
        ...matches.map((m) => ({ label: `What's in ${shortName(m.name)}?`, payload: `PRODUCT:${m.id}` })),
        { label: "Plans & pricing", payload: "PLANS" },
      ];
      break;
    }

    case "product_info":
      if (!product) {
        say("Which dataset do you mean?");
        quickReplies = products.map((p) => ({ label: shortName(p.name), payload: `PRODUCT:${p.id}` }));
        break;
      }
      ctx.lastProductId = product.id;
      say(`${product.name}: ${product.description}`);
      messages.push({
        type: "product_facts",
        product: summarize(product),
        facts: [
          { label: "Coverage", value: product.coverage },
          { label: "Regions", value: product.regions },
          { label: "Size", value: product.size },
          { label: "Formats", value: product.formats.join(", ") },
          { label: "Updated", value: product.updated },
          ...product.sample.slice(0, 2),
        ],
      });
      quickReplies = account
        ? [{ label: "Licensing", payload: "LICENSE" }, { label: "Other datasets", payload: "RECOMMEND" }]
        : [{ label: "How do I get access?", payload: "PLANS" }, { label: "Licensing", payload: "LICENSE" }];
      break;

    case "plans":
      say(pick(copy.plans));
      messages.push({
        type: "plan_cards",
        billing: "yearly",
        plans: plans.map((p) => ({
          id: p.id,
          name: p.name,
          tagline: p.tagline,
          pricePerMonth: p.price.yearly,
          highlight: Boolean(p.highlight),
        })),
      });
      say(pick(copy.plansAsk));
      quickReplies = planReplies;
      break;

    case "trial":
      say(pick(copy.trial));
      messages.push({ type: "link", label: `Start your ${TRIAL_DAYS}-day trial`, href: "/subscribe?plan=professional" });
      quickReplies = [
        { label: "Compare plans", payload: "PLANS" },
        { label: "How do I cancel?", payload: "CANCEL" },
      ];
      break;

    case "student":
      say(pick(copy.student));
      messages.push({ type: "link", label: "Start the Student trial", href: "/subscribe?plan=student" });
      quickReplies = [
        { label: "Recommend a dataset", payload: "RECOMMEND" },
        { label: "How to cite", payload: "LICENSE" },
      ];
      break;

    case "team":
      say(pick(copy.team));
      messages.push({ type: "link", label: "Start the Team trial", href: "/subscribe?plan=team" });
      quickReplies = [
        { label: "Talk to sales", payload: "HUMAN" },
        { label: "Payment by invoice", payload: "PAYMENT" },
      ];
      break;

    case "formats":
      if (product) say(`${shortName(product.name)} comes as ${product.formats.join(" and ")}.`);
      say(pick(copy.formats));
      quickReplies = [
        { label: "Licensing", payload: "LICENSE" },
        { label: "Recommend a dataset", payload: "RECOMMEND" },
      ];
      break;

    case "license":
      if (/commerc|client|resell|sell/i.test(req.text ?? "")) return redirect("LICENSE_COMMERCIAL");
      say(pick(copy.license));
      quickReplies = [
        { label: "Compare plans", payload: "PLANS" },
        { label: "Talk to a human", payload: "HUMAN" },
      ];
      break;

    case "license_commercial":
      say(pick(copy.licenseCommercial));
      messages.push({ type: "link", label: "Start the Professional trial", href: "/subscribe?plan=professional" });
      quickReplies = [
        { label: "Team plan", payload: "TEAM" },
        { label: "Custom licence", payload: "HUMAN" },
      ];
      break;

    case "access":
      say(pick(copy.access));
      messages.push(
        account
          ? { type: "link", label: "Open my library", href: "/library" }
          : { type: "link", label: "Sign in", href: "/login" },
      );
      break;

    case "account":
      if (!account) {
        say(pick(copy.accountSignedOut));
        messages.push({ type: "link", label: "Sign in", href: "/login" });
        quickReplies = [{ label: "Free trial", payload: "TRIAL" }];
        break;
      }
      say(`Here's your subscription, ${account.name.split(" ")[0]}:`);
      messages.push({
        type: "account_status",
        plan: getPlan(account.plan)!.name,
        status: account.status,
        facts: accountFacts(account),
      });
      quickReplies =
        account.status === "canceled"
          ? [{ label: "Talk to a human", payload: "HUMAN" }]
          : [
              { label: "Change plan", payload: "PLANS" },
              { label: "How do I cancel?", payload: "CANCEL" },
            ];
      break;

    case "payment":
      say(pick(copy.payment));
      break;

    case "discount":
      say(pick(copy.discount));
      quickReplies = [
        { label: "Yes, connect me", payload: "HUMAN" },
        { label: "Student plan", payload: "STUDENT" },
      ];
      break;

    case "cancel":
      say(pick(copy.cancel));
      if (account) messages.push({ type: "link", label: "Manage my plan", href: "/library" });
      break;

    case "newsletter":
      say(pick(copy.newsletterAsk));
      ctx.awaiting = "email";
      break;

    case "newsletter_signup": {
      const email = nlu.email!.toLowerCase();
      if (!EMAIL.test(email)) {
        say(pick(copy.newsletterInvalid));
        ctx.awaiting = "email";
        break;
      }
      await subscribeToNewsletter(email, "chat");
      say(
        `Done! I've sent a confirmation link to ${email}. Click it and the next issue of ${site.newsletterName} is on its way.`,
      );
      quickReplies = account ? [] : [{ label: "Try the full library free", payload: "TRIAL" }];
      break;
    }

    case "newsletter_invalid":
      say(pick(copy.newsletterInvalid));
      ctx.awaiting = "email";
      break;

    case "sources":
      say(pick(copy.sources));
      break;

    case "updates":
      if (product) say(`${shortName(product.name)} was last updated in ${product.updated}.`);
      say(pick(copy.updates));
      quickReplies = [{ label: "Get the newsletter", payload: "NEWSLETTER" }];
      break;

    case "human":
      say(pick(copy.human));
      messages.push({ type: "handoff", email: site.supportEmail, responseTime: "within 1 business day" });
      break;

    case "thanks":
      say(pick(copy.thanks));
      quickReplies = menu;
      break;

    case "goodbye":
      say(pick(copy.goodbye));
      break;

    case "menu":
      say("Sure. What else can I help with?");
      quickReplies = menu;
      break;

    default:
      nlu.intent = "fallback";
      ctx.fallbackCount += 1;
      if (ctx.fallbackCount >= 2) {
        say(pick(copy.fallbackHandoff));
        messages.push({ type: "handoff", email: site.supportEmail, responseTime: "within 1 business day" });
        ctx.fallbackCount = 0;
      } else {
        say(pick(copy.fallback));
        quickReplies = menu;
      }
  }

  if (nlu.intent !== "fallback") ctx.fallbackCount = 0;

  const entities: Record<string, string> = {};
  if (nlu.topic) entities.topic = nlu.topic;
  if (nlu.productId) entities.product = nlu.productId;
  if (nlu.email) entities.email = nlu.email;

  return { intent: nlu.intent, confidence: nlu.confidence, entities, messages, quickReplies, context: ctx };
}
