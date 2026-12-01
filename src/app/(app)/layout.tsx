import { LogOutIcon } from "lucide-react";
import { Suspense } from "react";
import { logout } from "@/app/(auth)/actions";
import { AppNav } from "@/components/app-nav";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";

async function UserEmail() {
  const { email } = await requireUser();
  return (
    <span className="hidden max-w-56 truncate text-sm text-muted-foreground lg:block">
      {email}
    </span>
  );
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1 flex-col bg-muted/40">
      <header className="sticky top-0 z-20 border-b bg-background">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Logo href="/dashboard" />
          {/* No celular a navegação ocupa a segunda linha */}
          <div className="order-last w-full sm:order-none sm:w-auto">
            <Suspense fallback={<div className="h-9" />}>
              <AppNav />
            </Suspense>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <Suspense>
              <UserEmail />
            </Suspense>
            <form action={logout}>
              <Button type="submit" variant="outline" size="lg">
                <LogOutIcon aria-hidden />
                Sair
              </Button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">{children}</main>
    </div>
  );
}
