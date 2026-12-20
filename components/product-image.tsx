import Image from "next/image";
import { cn } from "@/lib/utils";

interface Props {
  src: string | null;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}

export function ProductImage({ src, alt, sizes, priority, className }: Props) {
  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover object-[50%_66%]" />
      ) : (
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,var(--color-accent),transparent_60%),radial-gradient(circle_at_80%_90%,var(--color-secondary),transparent_55%)]"
        />
      )}
    </div>
  );
}
