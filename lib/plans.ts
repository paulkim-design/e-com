export type PlanId = "student" | "professional" | "team";
export type Billing = "monthly" | "yearly";

export interface Plan {
  id: PlanId;
  name: string;
  tagline: string;
  // Price per month in cents. Yearly is billed once a year at 12 × this.
  price: Record<Billing, number>;
  seats: number;
  downloadLimit: number | null; // per month, null = unlimited
  licence: string;
  features: string[];
  highlight?: boolean;
}

export const TRIAL_DAYS = 14;

export const plans: Plan[] = [
  {
    id: "student",
    name: "Student",
    tagline: "For theses, coursework and teaching.",
    price: { monthly: 900, yearly: 700 },
    seats: 1,
    downloadLimit: 20,
    licence: "Non-commercial use",
    features: [
      "All datasets in CSV and XLSX",
      "20 downloads per month",
      "Non-commercial licence",
      "Citation guide for every dataset",
    ],
  },
  {
    id: "professional",
    name: "Professional",
    tagline: "For consultants, analysts and journalists.",
    price: { monthly: 4900, yearly: 3900 },
    seats: 1,
    downloadLimit: null,
    licence: "Commercial use in reports and client work",
    highlight: true,
    features: [
      "Everything in Student",
      "Unlimited downloads",
      "Chart packs and PDF methodology",
      "Commercial licence for reports and client work",
      "Early access to new datasets",
    ],
  },
  {
    id: "team",
    name: "Team",
    tagline: "For brands, agencies and research groups.",
    price: { monthly: 14900, yearly: 11900 },
    seats: 5,
    downloadLimit: null,
    licence: "Extended licence, including internal tools",
    features: [
      "Everything in Professional",
      "5 seats, more on request",
      "API access",
      "Extended licence for internal tools and dashboards",
      "Invoice billing and priority support",
    ],
  },
];

// "€7" style label for the cheapest plan, billed yearly.
export const fromPrice = `€${Math.min(...plans.map((p) => p.price.yearly)) / 100}`;

export const getPlan = (id: string | undefined) => plans.find((p) => p.id === id);

export const comparison: { label: string; values: Record<PlanId, string | boolean> }[] = [
  { label: "All datasets", values: { student: true, professional: true, team: true } },
  { label: "Downloads per month", values: { student: "20", professional: "Unlimited", team: "Unlimited" } },
  { label: "CSV and XLSX files", values: { student: true, professional: true, team: true } },
  { label: "Chart packs and PDF methodology", values: { student: false, professional: true, team: true } },
  { label: "Twice-yearly data updates", values: { student: true, professional: true, team: true } },
  { label: "Early access to new datasets", values: { student: false, professional: true, team: true } },
  { label: "Commercial use", values: { student: false, professional: true, team: true } },
  { label: "Use in internal tools and dashboards", values: { student: false, professional: false, team: true } },
  { label: "API access", values: { student: false, professional: false, team: true } },
  { label: "Seats", values: { student: "1", professional: "1", team: "5" } },
  { label: "Support", values: { student: "Email", professional: "Email", team: "Priority" } },
];

export const faqs = [
  {
    q: "How does the free trial work?",
    a: `Every plan starts with ${TRIAL_DAYS} days free. You get full access to the library straight away, and you can cancel any time before the trial ends without paying anything.`,
  },
  {
    q: "Who can use the Student plan?",
    a: "Students, PhD candidates and teaching staff with a university email address. The data can be used for theses, coursework, teaching and academic publications.",
  },
  {
    q: "Can I use the data in client work?",
    a: "Yes, with Professional or Team. You can use figures and charts in reports, presentations and articles, as long as you cite the source. Reselling the raw files is not allowed on any plan.",
  },
  {
    q: "What happens to my downloads if I cancel?",
    a: "Files you downloaded while subscribed stay yours to use under the licence of your plan. You just won't get new datasets or updates.",
  },
  {
    q: "Can I switch plans later?",
    a: "Yes. Upgrades apply immediately, and downgrades take effect at the end of your current billing period.",
  },
  {
    q: "Do you offer NGO or bulk pricing?",
    a: "Yes. Non-profits get 40% off Professional and Team, and we offer custom plans for larger organisations. Get in touch and we'll set it up.",
  },
];
