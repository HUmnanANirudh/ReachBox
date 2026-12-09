import { Spinner } from "@/components";
import { DashboardPage, LoginPage } from "@/features";
import { authClient } from "@/lib";

export function App() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return session?.user ? <DashboardPage user={session.user} /> : <LoginPage />;
}
