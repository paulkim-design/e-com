import { site } from "@/lib/site";

export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`${className} inline-flex items-center justify-center rounded-[10px] bg-primary text-primary-foreground`}
    >
      <svg viewBox="0 0 24 24" className="size-[60%]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M5 19V9" />
        <path d="M10 19V5" />
        <path d="M15 19v-7" />
        <path d="M20 19V8" />
      </svg>
    </span>
  );
}

export function Logo() {
  return (
    <>
      <LogoMark />
      <span className="text-[15px]">{site.name}</span>
    </>
  );
}
