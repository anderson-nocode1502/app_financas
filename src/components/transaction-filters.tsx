"use client";

import { Loader2Icon, SearchIcon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";
import { MonthPicker } from "@/components/month-picker";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { CATEGORIES } from "@/lib/categories";
import type { Filters } from "@/lib/filters";

const SEARCH_DELAY_MS = 350;

export function TransactionFilters({ filters }: { filters: Filters }) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastSent = useRef(filters.search);

  // Sincroniza o campo quando a busca muda por fora (voltar, limpar filtros).
  useEffect(() => {
    if (filters.search === lastSent.current) return;
    clearTimeout(timer.current);
    lastSent.current = filters.search;
    if (inputRef.current) inputRef.current.value = filters.search;
  }, [filters.search]);

  useEffect(() => () => clearTimeout(timer.current), []);

  function update(key: "categoria" | "busca", value: string) {
    // Lê a URL atual no momento do envio para não desfazer outro filtro.
    const params = new URLSearchParams(window.location.search);
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete("pagina");
    startTransition(() => {
      router.replace(`${pathname}?${params}`, { scroll: false });
    });
  }

  function onSearch(value: string) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      lastSent.current = value.trim();
      update("busca", value.trim());
    }, SEARCH_DELAY_MS);
  }

  return (
    <div className="grid gap-2 md:grid-cols-[auto_auto_1fr]">
      <MonthPicker month={filters.month} />
      <NativeSelect
        aria-label="Categoria"
        className="w-full bg-background md:w-48 [&>select]:h-9"
        value={filters.category ?? ""}
        onChange={(e) => update("categoria", e.target.value)}
      >
        <NativeSelectOption value="">Todas as categorias</NativeSelectOption>
        {CATEGORIES.map((c) => (
          <NativeSelectOption key={c} value={c}>
            {c}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      <div className="relative">
        {pending ? (
          <Loader2Icon className="absolute top-2.5 left-2.5 size-4 animate-spin text-muted-foreground" aria-hidden />
        ) : (
          <SearchIcon className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" aria-hidden />
        )}
        <Input
          ref={inputRef}
          type="search"
          aria-label="Buscar por descrição"
          placeholder="Buscar por descrição"
          maxLength={120}
          defaultValue={filters.search}
          onChange={(e) => onSearch(e.target.value)}
          className="h-9 bg-background pl-8"
        />
      </div>
    </div>
  );
}
