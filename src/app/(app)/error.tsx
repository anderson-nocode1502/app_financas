"use client";

import { Button } from "@/components/ui/button";

export default function AppError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 py-16 text-center">
      <h1 className="text-lg font-semibold">Não foi possível carregar a página</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        Verifique sua conexão e tente novamente. Se este é o primeiro acesso,
        confirme que a migração do banco foi executada no Supabase.
      </p>
      <Button size="lg" onClick={() => retry()}>
        Tentar novamente
      </Button>
    </div>
  );
}
