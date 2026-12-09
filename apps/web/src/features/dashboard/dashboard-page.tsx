import { Button } from "@/components";
import { authClient } from "@/lib";

interface DashboardPageProps {
  user: { name: string; email: string; image?: string | null };
}

export function DashboardPage({ user }: DashboardPageProps) {
  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b px-6 py-3">
        <div className="flex items-center gap-3">
          {user.image && <img src={user.image} alt="" className="h-8 w-8 rounded-full" />}
          <div>
            <p className="text-sm font-medium">{user.name}</p>
            <p className="text-xs text-gray-500">{user.email}</p>
          </div>
        </div>
        <Button variant="ghost" onClick={() => authClient.signOut()}>
          Logout
        </Button>
      </header>
      <main className="p-6">{/* Scheduled / Sent tabs + Compose go here */}</main>
    </div>
  );
}
