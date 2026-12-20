import { site } from "@/lib/site";
import { getPlan, TRIAL_DAYS, type Billing, type PlanId } from "@/lib/plans";
import { formatPrice } from "@/lib/format";
import type { QuickReply } from "./types";

// "€39" style price for copy, read from the plan data so the bot never drifts from the pricing page.
const eur = (plan: PlanId, billing: Billing) => formatPrice(getPlan(plan)!.price[billing]).replace(/[.,]00$/, "");

/*
 * Conversation content for the scripted demo assistant.
 * Intents are matched by phrases (strong signal) and keywords (weak signal).
 * Keywords match the start of a word, so "recycl" matches "recycling".
 */

export interface IntentDef {
  id: string;
  phrases: string[];
  keywords: string[];
}

export const intents: IntentDef[] = [
  {
    id: "greeting",
    phrases: ["good morning", "good afternoon", "good evening", "hi there"],
    keywords: ["hi", "hello", "hey", "hallo", "moin", "servus", "hiya", "yo"],
  },
  {
    id: "identity",
    phrases: ["are you a bot", "are you human", "who are you", "what are you", "are you real", "are you ai"],
    keywords: ["bot", "robot"],
  },
  {
    id: "capabilities",
    phrases: ["what can you do", "how can you help", "help me", "what do you know"],
    keywords: ["help", "menu", "options"],
  },
  {
    id: "recommend",
    phrases: ["which dataset", "which report", "where do i start", "for my research", "for a presentation", "best dataset", "most popular dataset"],
    keywords: ["recommend", "suggest", "advice", "bestseller", "research"],
  },
  {
    id: "catalog",
    phrases: ["what do you have", "show me the datasets", "all datasets", "show me everything", "what datasets", "what's in the library", "whats in the library"],
    keywords: ["catalog", "catalogue", "datasets", "library", "browse"],
  },
  {
    id: "plans",
    phrases: ["how much", "what does it cost", "which plan", "what plans", "pricing plans", "monthly price", "is it expensive", "how do i subscribe", "sign up for a plan"],
    keywords: ["price", "prices", "pricing", "cost", "plan", "plans", "subscription", "subscribe", "membership", "expensive", "cheap", "euro"],
  },
  {
    id: "trial",
    phrases: ["free trial", "try it", "try it out", "test it first", "for free", "is it free"],
    keywords: ["trial", "free", "try", "test"],
  },
  {
    id: "student",
    phrases: ["for my thesis", "i'm a student", "i am a student", "student plan", "student price", "for my master", "for my bachelor", "for my phd"],
    keywords: ["student", "students", "thesis", "university", "uni", "phd", "master", "bachelor", "academic", "teaching", "professor"],
  },
  {
    id: "team",
    phrases: ["for my team", "for my company", "more seats", "several people", "my colleagues", "enterprise plan", "api access"],
    keywords: ["team", "seats", "seat", "colleagues", "company", "enterprise", "api", "organisation", "organization", "brand", "agency"],
  },
  {
    id: "product_info",
    phrases: ["what's inside", "whats inside", "what is inside", "tell me more", "more about", "what's included", "what is included", "how many rows", "which countries", "sample data"],
    keywords: ["details", "included", "contains", "columns", "rows", "coverage", "countries", "sample", "preview"],
  },
  {
    id: "formats",
    phrases: ["file format", "what format", "open in excel", "power bi", "can i use python", "machine readable"],
    keywords: ["format", "csv", "xlsx", "excel", "pdf", "json", "tableau", "python", "file"],
  },
  {
    id: "license",
    phrases: ["can i use", "commercial use", "how to cite", "share with my team", "publish the data", "use it in"],
    keywords: ["license", "licence", "licensing", "commercial", "cite", "citation", "attribution", "copyright", "redistribute"],
  },
  {
    id: "access",
    phrases: ["how do i download", "how do i get", "where are my files", "how do i access", "where do i find", "download limit"],
    keywords: ["download", "downloads", "access", "login", "log", "sign"],
  },
  {
    id: "account",
    phrases: ["my subscription", "my plan", "my account", "when does my trial end", "next payment", "am i subscribed", "my trial", "how many downloads"],
    keywords: ["account", "renewal", "renew", "billing"],
  },
  {
    id: "payment",
    phrases: ["how can i pay", "payment methods", "pay with", "do you accept", "need an invoice", "company invoice"],
    keywords: ["pay", "payment", "paypal", "card", "visa", "mastercard", "invoice", "vat", "receipt", "sepa"],
  },
  {
    id: "discount",
    phrases: ["promo code", "discount code", "any deals", "ngo pricing", "non-profit", "nonprofit"],
    keywords: ["discount", "coupon", "promo", "voucher", "deal", "sale", "ngo", "charity"],
  },
  {
    id: "cancel",
    phrases: ["money back", "cancel my subscription", "stop my subscription", "end my subscription", "cancel my trial"],
    keywords: ["cancel", "cancellation", "refund", "unsubscribe", "terminate", "quit"],
  },
  {
    id: "newsletter",
    phrases: ["the newsletter", "a newsletter", "mailing list", "monthly thread", "email updates", "sign me up", "keep me posted", "subscribe to the newsletter"],
    keywords: ["newsletter", "newsletters", "mailing"],
  },
  {
    id: "sources",
    phrases: ["where does the data come from", "is the data reliable", "how was it collected", "data sources"],
    keywords: ["source", "sources", "methodology", "reliable", "accurate", "accuracy", "collected", "peer", "verified"],
  },
  {
    id: "updates",
    phrases: ["how recent", "how often", "last updated", "is it up to date", "future updates", "new datasets"],
    keywords: ["updated", "update", "updates", "recent", "latest", "outdated", "fresh"],
  },
  {
    id: "human",
    phrases: ["talk to a human", "real person", "speak to someone", "customer service", "contact you", "talk to someone"],
    keywords: ["human", "agent", "person", "support", "contact", "phone", "complaint"],
  },
  {
    id: "thanks",
    phrases: ["thank you", "thanks a lot", "that helps", "that's helpful", "perfect thanks"],
    keywords: ["thanks", "thx", "ty", "danke", "cheers", "great", "awesome", "perfect"],
  },
  {
    id: "goodbye",
    phrases: ["see you", "that's all", "thats all", "nothing else", "have a nice day"],
    keywords: ["bye", "goodbye", "ciao", "tschüss", "later"],
  },
];

// Topic and product entities.
export const topicKeywords: Record<string, string[]> = {
  climate: ["carbon", "co2", "co₂", "emission", "climate", "ghg", "greenhouse", "footprint"],
  water: ["water", "dye", "dyeing", "chemical", "pollution", "wastewater"],
  labour: ["wage", "worker", "labour", "labor", "salary", "salaries", "working hours", "social", "factory"],
  circularity: ["waste", "recycl", "circular", "second-hand", "secondhand", "resale", "landfill", "reuse"],
};

export const productKeywords: Record<string, string[]> = {
  prod_S0CbdSA2WyJfOT: ["carbon", "co2", "co₂", "emission", "ghg", "greenhouse"],
  prod_S0CYLXd5yuIdYv: ["water use", "water consumption", "water footprint", "water report", "litre", "liter"],
  prod_S0CYFv0X4A84oo: ["dye", "dyeing", "chemical", "pollution", "wastewater", "chart"],
  prod_S0Cb4hve3bdFZ3: ["wage", "worker", "labour", "labor", "salary", "salaries", "working hours"],
  prod_S0CccOiLrZuJ6i: ["waste", "recycl", "second-hand", "secondhand", "resale", "landfill", "circular"],
};

export const menu: QuickReply[] = [
  { label: "Which plan fits me?", payload: "PLANS" },
  { label: "Recommend a dataset", payload: "RECOMMEND" },
  { label: "Free trial", payload: "TRIAL" },
  { label: "Newsletter", payload: "NEWSLETTER" },
];

export const topicReplies: QuickReply[] = [
  { label: "Climate & CO₂", payload: "TOPIC:climate" },
  { label: "Water & chemicals", payload: "TOPIC:water" },
  { label: "Labour & wages", payload: "TOPIC:labour" },
  { label: "Waste & recycling", payload: "TOPIC:circularity" },
];

export const planReplies: QuickReply[] = [
  { label: "I'm a student", payload: "STUDENT" },
  { label: "I work with clients", payload: "LICENSE_COMMERCIAL" },
  { label: "It's for a team", payload: "TEAM" },
];

// Static copy. Several variants per intent so repeat questions don't feel canned.
export const copy = {
  welcome: [
    `Hi, I'm ${site.assistantName}, the ${site.name} assistant. I can help you pick a plan, find the right dataset or explain licensing.`,
  ],
  greeting: [
    "Hi there! What are you working on today?",
    "Hello! Looking for data on something specific?",
    "Hey! Happy to help. What topic are you researching?",
  ],
  identity: [
    `I'm ${site.assistantName}, a scripted demo assistant. I match your message to an intent and answer with structured payloads, no live AI model involved. For anything I can't handle, a human on our team can step in.`,
  ],
  capabilities: [
    "I can help you choose a plan, find datasets, explain licences and formats, check your subscription and sign you up for our newsletter.",
  ],
  recommendAsk: [
    "Happy to help you choose. Which topic is your work about?",
    "Sure! To point you to the right dataset: which area are you focusing on?",
  ],
  catalog: ["Every plan includes the full library. Here's what's in it right now:"],
  plans: [
    `There are three plans, and every one includes all datasets. You can try any of them free for ${TRIAL_DAYS} days:`,
  ],
  plansAsk: ["What will you use the data for? Then I can point you to the right plan."],
  trial: [
    `Every plan starts with a ${TRIAL_DAYS}-day free trial with full access, and you don't need a card to start. If you cancel before it ends, you pay nothing. We send you a reminder 3 days before.`,
  ],
  student: [
    `The Student plan is ${eur("student", "yearly")} per month billed yearly, or ${eur("student", "monthly")} monthly. It includes every dataset in CSV and XLSX, 20 downloads a month and a citation guide. You just need a university email address.`,
  ],
  team: [
    `The Team plan is ${eur("team", "yearly")} per month billed yearly (${eur("team", "monthly")} monthly) for 5 seats. It adds API access, an extended licence for internal tools and dashboards, and invoice billing. Need more than 5 seats or custom data? Our team will put together an offer.`,
  ],
  formats: [
    "Every dataset comes as CSV and XLSX, which open in Excel, Google Sheets, Python, R, Tableau and Power BI. Professional and Team also include the PDF methodology notes and PNG chart packs. Team plans can pull everything through the API.",
  ],
  license: [
    "The licence depends on your plan. Student covers theses, coursework, teaching and academic papers. Professional adds commercial use in reports, client work and articles. Team also covers internal tools and dashboards. Reselling the raw files is never allowed, and we ask you to cite the source.",
  ],
  licenseCommercial: [
    `For client work, reports and articles you need Professional, at ${eur("professional", "yearly")} per month billed yearly. If you want to build the data into internal tools or dashboards, go for Team. Selling the data inside your own product needs a custom licence.`,
  ],
  access: [
    "Members find every dataset in My library, from the first day of the trial. Hit Download and you get the files right away. Student plans have 20 downloads a month; Professional and Team are unlimited.",
  ],
  accountSignedOut: [
    "You're not signed in right now, so I can't see a subscription. Sign in, or start a free trial if you don't have one yet.",
  ],
  payment: [
    "After the trial, you can pay by credit or debit card or PayPal, processed securely by Stripe. Team plans can also pay by invoice or SEPA transfer. Prices include VAT, and you get a receipt every billing period.",
  ],
  discount: [
    `Yearly billing saves 20% on every plan. Students get their own plan from ${eur("student", "yearly")} per month, and non-profits get 40% off Professional and Team. Want me to connect you with the team for NGO pricing?`,
  ],
  cancel: [
    "You can cancel any time in My library under Plan and billing. If you cancel during the trial, you pay nothing. On a paid plan you keep access until the end of the period you paid for, and yearly plans can be refunded within 14 days.",
  ],
  newsletterAsk: [
    `${site.newsletterName} is our free monthly newsletter: one chart, three numbers and the month's most important change in fashion's footprint. What's your email? I'll sign you up.`,
  ],
  newsletterInvalid: ["That doesn't look like an email address. Could you check it and send it again?"],
  sources: [
    "Our datasets are compiled from public and peer-reviewed sources such as UN and OECD statistics, the ILO, the European Environment Agency, Textile Exchange and academic life-cycle studies. Every row links to its source, and each dataset has a methodology note on how figures were cleaned and harmonised.",
  ],
  updates: [
    "Every dataset is reviewed twice a year, and new datasets are added regularly. Updates land in your library automatically, and Professional and Team members get early access to new releases.",
  ],
  human: ["Of course. Our team usually replies within one business day."],
  thanks: ["You're welcome! Anything else I can help with?", "Glad I could help. Anything else?", "Anytime! Let me know if something else comes up."],
  goodbye: ["Thanks for stopping by. Good luck with your project!", "Bye for now! I'm here if you need anything else."],
  fallback: [
    "Sorry, I didn't quite catch that. Could you rephrase it? You can also pick one of the options below.",
    "Hmm, that one's outside what I know. Try asking about plans, datasets, licensing or the free trial.",
  ],
  fallbackHandoff: ["I don't seem to understand this one, sorry. It's probably best to ask a person on our team."],
};
