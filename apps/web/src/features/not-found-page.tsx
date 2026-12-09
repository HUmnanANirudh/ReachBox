import { Link } from "@tanstack/react-router";
import { buttonStyles, Logo } from "@/components";

export function NotFoundPage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <Logo withWordmark={false} size={32} />
      <h1 className="text-lg font-semibold text-zinc-900">Page not found</h1>
      <p className="text-sm text-zinc-500">That link doesn't go anywhere in ReachBox.</p>
      <Link to="/" className={buttonStyles({ variant: "secondary" })}>
        Go home
      </Link>
    </div>
  );
}
