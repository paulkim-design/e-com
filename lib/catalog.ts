import "server-only";
import Stripe from "stripe";
import { cache } from "react";
import { stripe } from "./stripe";

import { topicLabels, type Topic } from "./topics";

export { topicLabels, type Topic };

export interface Product {
  id: string;
  name: string;
  description: string;
  image: string | null;
  price: number; // minor units (cents)
  currency: string;
  priceId: string | null;
  topic: Topic;
  formats: string[];
  coverage: string;
  regions: string;
  size: string;
  updated: string;
  highlights: string[];
  sample: { label: string; value: string }[];
}

type Enrichment = Omit<
  Product,
  "id" | "name" | "description" | "image" | "price" | "currency" | "priceId"
>;

/*
 * Stripe only stores name, description, image and price. The extra fields below
 * are demo metadata for the portfolio case study, keyed by Stripe product id.
 */
const enrichment: Record<string, Enrichment> = {
  prod_S0CbdSA2WyJfOT: {
    topic: "climate",
    formats: ["CSV", "XLSX"],
    coverage: "2012 to 2025",
    regions: "Global, 42 countries",
    size: "38 fabrics, 120 brands",
    updated: "November 2026",
    highlights: [
      "kg CO₂e per kg of fabric, cradle to gate",
      "Emissions split by production stage",
      "Transport impact by mode (sea, air, road)",
      "Brand-level Scope 1 to 3 disclosures",
    ],
    sample: [
      { label: "Polyester", value: "9.5 kg CO₂e/kg" },
      { label: "Conventional cotton", value: "5.9 kg CO₂e/kg" },
      { label: "Air vs sea freight", value: "up to 35×" },
    ],
  },
  prod_S0CYLXd5yuIdYv: {
    topic: "water",
    formats: ["CSV", "XLSX", "PDF report"],
    coverage: "2010 to 2025",
    regions: "Global, 30 producing regions",
    size: "40 materials, 9 process steps",
    updated: "October 2026",
    highlights: [
      "Litres per kg for 40 fibres and blends",
      "Blue, green and grey water footprint",
      "Benchmarks per garment type",
      "Water-stress overlay by sourcing region",
    ],
    sample: [
      { label: "Cotton T-shirt", value: "≈ 2,700 L" },
      { label: "Pair of jeans", value: "≈ 7,500 L" },
      { label: "Recycled polyester", value: "−90% vs cotton" },
    ],
  },
  prod_S0CYFv0X4A84oo: {
    topic: "water",
    formats: ["CSV", "XLSX", "Chart pack"],
    coverage: "2014 to 2025",
    regions: "22 dyeing hubs in Asia, Europe and the Americas",
    size: "1,800 facility records",
    updated: "September 2026",
    highlights: [
      "Wastewater pollutant levels by region",
      "Chemical usage per dyeing method",
      "Ready-made charts for slides and reports",
      "Regulation overview per country",
    ],
    sample: [
      { label: "Industrial water pollution", value: "≈ 20% from dyeing" },
      { label: "Dye classes covered", value: "11" },
      { label: "Charts included", value: "24" },
    ],
  },
  prod_S0Cb4hve3bdFZ3: {
    topic: "labour",
    formats: ["CSV", "XLSX", "PDF methodology"],
    coverage: "2015 to 2025",
    regions: "14 manufacturing countries",
    size: "6,200 rows",
    updated: "November 2026",
    highlights: [
      "Minimum vs living wage gap per country",
      "Average weekly working hours",
      "Employment by gender and sector",
      "Sources linked for every figure",
    ],
    sample: [
      { label: "Countries", value: "14" },
      { label: "Workers represented", value: "≈ 60 million" },
      { label: "Median wage gap", value: "≈ 45%" },
    ],
  },
  prod_S0CccOiLrZuJ6i: {
    topic: "circularity",
    formats: ["CSV", "XLSX"],
    coverage: "2000 to 2025",
    regions: "EU, US, UK, Japan, China, India",
    size: "12,400 rows",
    updated: "December 2026",
    highlights: [
      "Textile waste per capita and per country",
      "Collection, reuse and recycling rates",
      "Second-hand market size and growth",
      "Landfill and incineration share",
    ],
    sample: [
      { label: "Textiles recycled into new clothing", value: "< 1%" },
      { label: "EU textile waste per person", value: "≈ 16 kg/yr" },
      { label: "Second-hand growth", value: "3× retail" },
    ],
  },
};

const defaultEnrichment: Enrichment = {
  topic: "circularity",
  formats: ["CSV"],
  coverage: "Multi-year",
  regions: "Global",
  size: "See description",
  updated: "2026",
  highlights: [],
  sample: [],
};

// Used when Stripe is not configured, so the demo still renders.
const fallbackProducts: Omit<Product, keyof Enrichment>[] = [
  ["prod_S0CccOiLrZuJ6i", "Textile Waste & Recycling – Industry Data", 1400, "Data on global textile waste, recycling rates, and second-hand market trends. Includes insights on landfill contribution and circular economy efforts."],
  ["prod_S0Cb4hve3bdFZ3", "Garment Worker Statistics – Wages & Conditions", 1700, "A dataset on garment worker wages, average working hours, and employment distribution across key manufacturing countries. Based on publicly available reports and studies."],
  ["prod_S0CbdSA2WyJfOT", "Fashion Carbon Footprint – Emissions Data", 900, "A collection of carbon footprint data for different fabrics, fashion production steps, and brand-level emissions. Includes CO₂ per kg of fabric and transport-related impacts."],
  ["prod_S0CYFv0X4A84oo", "Global Textile Dyeing – Data & Visuals", 1200, "A dataset on global textile dyeing processes, including water pollution levels, chemical usage, and regional impacts. Comes with visual charts for reference."],
  ["prod_S0CYLXd5yuIdYv", "Water Use in Fashion – Data Report", 900, "A comprehensive dataset on water consumption across different textiles and fashion production processes. Includes figures on water usage per material and industry benchmarks."],
].map(([id, name, price, description]) => ({
  id: id as string,
  name: name as string,
  description: description as string,
  price: price as number,
  image: null,
  currency: "eur",
  priceId: null,
}));

function enrich(base: Omit<Product, keyof Enrichment>): Product {
  return { ...base, ...(enrichment[base.id] ?? defaultEnrichment) };
}

function fromStripe(p: Stripe.Product): Product {
  const price = p.default_price as Stripe.Price | null;
  return enrich({
    id: p.id,
    name: p.name,
    description: p.description ?? "",
    image: p.images?.[0] ?? null,
    price: price?.unit_amount ?? 0,
    currency: price?.currency ?? "eur",
    priceId: price?.id ?? null,
  });
}

export const getProducts = cache(async (): Promise<Product[]> => {
  if (!process.env.STRIPE_SECRET_KEY) return fallbackProducts.map(enrich);
  try {
    const res = await stripe.products.list({
      active: true,
      expand: ["data.default_price"],
      limit: 100,
    });
    return res.data.map(fromStripe);
  } catch (error) {
    console.error("Stripe unavailable, using fallback catalog:", error);
    return fallbackProducts.map(enrich);
  }
});

export async function getProduct(id: string): Promise<Product | null> {
  const products = await getProducts();
  return products.find((p) => p.id === id) ?? null;
}
