import { Link } from "@tanstack/react-router";
import { Button, Logo, Spinner } from "@/components";
import { AUTH_COPY, type AuthMode } from "../content";
import { EmailForm, type Credentials } from "./email-form";
import { GoogleMark } from "./google-mark";
import { OrDivider } from "./or-divider";

export type AuthMethod = "google" | "email";

/** Right half of the auth page: Google, or name/email/password, to sign in or sign up. */
export function AuthForm({
  mode,
  pending,
  error,
  onGoogle,
  onEmail,
}: {
  mode: AuthMode;
  /** Which method is in flight, if any. Both are disabled while one runs. */
  pending: AuthMethod | null;
  /** Message from the auth server, shown above the form. */
  error?: string;
  onGoogle: () => void;
  onEmail: (values: Credentials) => void;
}) {
  const copy = AUTH_COPY[mode];
  return (
    <div className="w-full max-w-sm animate-fade-in">
      <Logo size={32} withWordmark={false} className="lg:hidden" />
      <h1 className="mt-6 text-3xl font-semibold tracking-[-0.03em] text-zinc-950 lg:mt-0">
        {copy.title}
      </h1>
      <p className="mt-2 text-pretty text-zinc-500">{copy.lead}</p>

      {error && (
        <p role="alert" className="mt-6 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <Button
        variant="secondary"
        size="lg"
        onClick={onGoogle}
        disabled={pending !== null}
        className="mt-8 h-11 w-full text-[15px]"
      >
        {pending === "google" ? <Spinner /> : <GoogleMark />}
        {pending === "google" ? "Connecting to Google…" : copy.button}
      </Button>

      <div className="my-6">
        <OrDivider />
      </div>

      <EmailForm
        mode={mode}
        submitLabel={copy.submit}
        pending={pending === "email"}
        disabled={pending !== null}
        onSubmit={onEmail}
      />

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
