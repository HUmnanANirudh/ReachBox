import { Link } from "@tanstack/react-router";
import { Button, Logo, Spinner } from "@/components";
import { AUTH_COPY, type AuthMode } from "../content";
import { GoogleMark } from "./google-mark";

/** Right half of the auth page: Google-only sign in / sign up. */
export function AuthForm({
  mode,
  pending,
  onContinue,
}: {
  mode: AuthMode;
  pending: boolean;
  onContinue: () => void;
}) {
  const copy = AUTH_COPY[mode];
  return (
    <div className="w-full max-w-sm animate-fade-in">
      <Logo size={32} withWordmark={false} className="lg:hidden" />
      <h1 className="mt-6 text-3xl font-semibold tracking-[-0.03em] text-zinc-950 lg:mt-0">
        {copy.title}
      </h1>
      <p className="mt-2 text-pretty text-zinc-500">{copy.lead}</p>

      <Button
        variant="secondary"
        size="lg"
        onClick={onContinue}
        disabled={pending}
        className="mt-8 h-11 w-full text-[15px]"
      >
        {pending ? <Spinner /> : <GoogleMark />}
        {pending ? "Connecting to Google…" : copy.button}
      </Button>

      <p className="mt-6 text-center text-sm text-zinc-500">
        {copy.switchPrompt}{" "}
        <Link
          to={copy.switchTo}
          className="font-medium text-zinc-900 underline decoration-zinc-300 underline-offset-4 hover:decoration-zinc-900"
        >
          {copy.switchLabel}
        </Link>
      </p>
    </div>
  );
}
