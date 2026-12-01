import { Logo } from "@/components/logo";
import { getSupabaseEnv, NOT_CONFIGURED_MESSAGE } from "@/lib/env";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 bg-muted/40 px-4 py-10">
      <Logo />
      {!getSupabaseEnv() && (
        <p className="w-full max-w-sm rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          {NOT_CONFIGURED_MESSAGE}
        </p>
      )}
      <div className="w-full max-w-sm">{children}</div>
    </main>
  );
}
