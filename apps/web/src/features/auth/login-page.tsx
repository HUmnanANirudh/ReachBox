import { useState } from "react";
import { Button } from "@/components";
import { authClient } from "@/lib";

export function LoginPage() {
  const [error, setError] = useState<string | null>(null);

  const signInWithGoogle = async () => {
    const result = await authClient.signIn.social({
      provider: "google",
      callbackURL: window.location.origin,
    });
    if (result.error) setError(result.error.message ?? "Sign in failed");
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-semibold">Login</h1>
      <Button onClick={signInWithGoogle}>Login with Google</Button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </main>
  );
}
