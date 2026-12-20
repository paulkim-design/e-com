import Link from "next/link";
import { site } from "@/lib/site";
import { Logo } from "./logo";
import { NewsletterForm } from "./newsletter-form";

const columns = [
  {
    title: "Product",
    links: [
      { href: "/products", label: "Datasets" },
      { href: "/pricing", label: "Pricing" },
      { href: "/library", label: "My library" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/pricing#faq", label: "FAQ" },
      { href: `mailto:${site.supportEmail}`, label: "Contact" },
      { href: "/login", label: "Sign in" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border/70">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1.6fr]">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5 font-medium">
            <Logo />
          </div>
          <p className="max-w-xs text-sm text-muted-foreground">{site.description}</p>
        </div>
        {columns.map((col) => (
          <div key={col.title} className="space-y-3 text-sm">
            <p className="font-medium">{col.title}</p>
            <ul className="space-y-2 text-muted-foreground">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link className="hover:text-foreground" href={l.href}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="space-y-3 text-sm">
          <p className="font-medium">{site.newsletterName}</p>
          <p className="text-muted-foreground">One chart and three numbers on fashion&apos;s footprint, once a month.</p>
          <NewsletterForm source="footer" />
        </div>
      </div>
      <div className="border-t border-border/70">
        <p className="mx-auto max-w-6xl px-4 py-6 text-xs text-muted-foreground sm:px-6">
          Portfolio demo. Subscriptions are simulated in your browser, and the assistant answers from scripted payloads.
        </p>
      </div>
    </footer>
  );
}
