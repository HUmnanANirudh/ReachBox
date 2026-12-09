import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { buttonStyles, Icon } from "@/components";
import { AuthForm, AuthShowcase, type AuthMethod } from "./components";
import type { AuthMode } from "./content";

/** Split auth page: landscape pitch on the left (desktop), sign-in form on the right. */
function AuthPage({ mode }: { mode: AuthMode }) {
  const navigate = useNavigate();
  const [pending, setPending] = useState<AuthMethod | null>(null);

  // Prototype: no real auth; a short pause, then straight to the dashboard.
  function signIn(method: AuthMethod) {
    setPending(method);
    setTimeout(() => void navigate({ to: "/scheduled" }), 600);
  }

  return (
    <div className="grid min-h-dvh bg-white p-3 lg:grid-cols-2">
      <div className="hidden lg:flex">
        <AuthShowcase />
      </div>
      <main className="flex flex-col">
        <header className="flex h-14 items-center px-3">
          <Link to="/" className={buttonStyles({ variant: "ghost", size: "sm" })}>
            <Icon icon={ArrowLeft01Icon} size={14} />
            Back to site
          </Link>
        </header>
        <div className="flex flex-1 items-center justify-center px-6 pb-14">
          <AuthForm
            key={mode}
            mode={mode}
            pending={pending}
            onGoogle={() => signIn("google")}
            onEmail={() => signIn("email")}
          />
        </div>
      </main>
    </div>
  );
}

export const LoginPage = () => <AuthPage mode="signin" />;
export const SignupPage = () => <AuthPage mode="signup" />;
