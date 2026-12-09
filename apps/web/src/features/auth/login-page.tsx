import { ArrowLeft01Icon, GoogleIcon } from "@hugeicons/core-free-icons";
import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button, buttonStyles, Icon, Logo, Spinner } from "@/components";

export function LoginPage() {
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);

  // Prototype: no OAuth round-trip; a short pause, then straight to the dashboard.
  function signIn() {
    setPending(true);
    setTimeout(() => void navigate({ to: "/scheduled" }), 600);
  }

  return (
    <div className="flex min-h-dvh flex-col bg-zinc-50/70">
      <header className="flex h-16 items-center px-6">
        <Link to="/" className={buttonStyles({ variant: "ghost", size: "sm" })}>
          <Icon icon={ArrowLeft01Icon} size={14} />
          Back
        </Link>
      </header>

      <main className="flex flex-1 items-start justify-center px-6 pt-[12vh]">
        <div className="w-full max-w-sm animate-fade-in rounded-2xl bg-white p-8 shadow-[0_12px_40px_-12px_rgb(24_24_27/0.15),0_0_0_1px_rgb(24_24_27/0.06)]">
          <Logo size={32} withWordmark={false} />
          <h1 className="mt-6 text-xl font-semibold tracking-[-0.02em] text-zinc-900">
            Sign in to ReachBox
          </h1>
          <p className="mt-1.5 text-sm text-zinc-500">Use your Google account to continue.</p>

          <Button
            variant="secondary"
            size="lg"
            onClick={signIn}
            disabled={pending}
            className="mt-7 w-full"
          >
            {pending ? <Spinner /> : <Icon icon={GoogleIcon} />}
            {pending ? "Signing in…" : "Continue with Google"}
          </Button>

          <p className="mt-6 text-center text-xs text-zinc-500">
            Prototype: no account needed. This skips straight to the dashboard.
          </p>
        </div>
      </main>
    </div>
  );
}
