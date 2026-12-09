import { UserAvatar } from "@/components";
import { cn } from "@/lib";
import type { Testimonial } from "../content";
export function TestimonialCard({
  testimonial: t,
  featured = false,
  className,
}: {
  testimonial: Testimonial;
  featured?: boolean;
  className?: string;
}) {
  return (
    <figure
      className={cn(
        "flex flex-col rounded-2xl bg-white p-6 ring-1 ring-zinc-200/80",
        featured && "md:p-10",
        className,
      )}
    >
      <p className="text-sm font-semibold text-accent-700">{t.result}</p>
      <blockquote
        className={cn(
          "mt-3 flex-1 text-pretty",
          featured
            ? "text-xl leading-snug tracking-[-0.01em] text-zinc-900 md:text-2xl"
            : "text-[15px] leading-relaxed text-zinc-700",
        )}
      >
        “{t.quote}”
      </blockquote>
      <figcaption className="mt-6 flex items-center gap-3">
        <UserAvatar name={t.name} size={featured ? 40 : 32} />
        <div className="text-sm">
          <p className="font-medium text-zinc-900">{t.name}</p>
          <p className="text-zinc-500">
            {t.role}, {t.company}
          </p>
        </div>
      </figcaption>
    </figure>
  );
}
