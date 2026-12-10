import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { AuthForm, AuthShowcase, type AuthMethod, type Credentials } from "./components";
import type { AuthMode } from "./content";

/** Split auth page: landscape pitch on the left (desktop), sign-in form on the right. */
function AuthPage({ mode }: { mode: AuthMode }) {
  const navigate = useNavigate();
  const [pending, setPending] = useState<AuthMethod | null>(null);
  const [error, setError] = useState<string>();

  async function run(
    method: AuthMethod,
    request: () => Promise<{ error: { message?: string } | null }>,
  ) {
    setPending(method);
    setError(undefined);
    const result = await request().catch(() => ({ error: { message: undefined } }));
    if (result.error) {
      setPending(null);
      setError(result.error.message || "Couldn't sign you in. Try again.");
      return;
    }
    // Google leaves the page for its consent screen; email lands here signed in.
    if (method === "email") void navigate({ to: "/scheduled" });
  }

  const onGoogle = () =>
    run("google", () =>
      authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/scheduled`,
      }),
    );
  const onEmail = ({ name, email, password }: Credentials) =>
    run("email", () =>
      mode === "signup"
        ? authClient.signUp.email({ name, email, password })
        : authClient.signIn.email({ email, password }),
    );

  return (
    <div className="grid min-h-dvh bg-white p-3 lg:grid-cols-2">
      <div className="hidden lg:flex">
        <AuthShowcase />
      </div>
      <main className="flex flex-col">
        <div className="flex flex-1 items-center justify-center px-6 pb-14">
          <AuthForm
            key={mode}
            mode={mode}
            pending={pending}
            error={error}
            onGoogle={onGoogle}
            onEmail={onEmail}
          />
        </div>
      </main>
    </div>
  );
}

export const LoginPage = () => <AuthPage mode="signin" />;
export const SignupPage = () => <AuthPage mode="signup" />;
