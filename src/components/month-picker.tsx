"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { isValidMonth, MONTH_NAMES, shiftMonth } from "@/lib/dates";
import { cn } from "@/lib/utils";

/** Seletor de mês/ano que grava a escolha no parâmetro ?mes= da URL. */
export function MonthPicker({ month }: { month: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  const [year, monthNumber] = month.split("-").map(Number);
  const years = Array.from({ length: 8 }, (_, i) => year - 5 + i);

  function go(next: string) {
    if (!isValidMonth(next)) return;
    const params = new URLSearchParams(searchParams);
    params.set("mes", next);
    params.delete("pagina");
    startTransition(() => {
      router.push(`${pathname}?${params}`, { scroll: false });
    });
  }

  function toMonth(y: number, m: number) {
    return `${y}-${String(m).padStart(2, "0")}`;
  }

  return (
    <div
      role="group"
      aria-label="Período"
      aria-busy={pending}
      className={cn("flex items-center gap-1.5", pending && "opacity-60")}
    >
      <Button
        variant="outline"
        size="icon-lg"
        aria-label="Mês anterior"
        onClick={() => go(shiftMonth(month, -1))}
      >
        <ChevronLeftIcon aria-hidden />
      </Button>
      <NativeSelect
        aria-label="Mês"
        className="flex-1 bg-background [&>select]:h-9"
        value={monthNumber}
        onChange={(e) => go(toMonth(year, Number(e.target.value)))}
      >
        {MONTH_NAMES.map((name, i) => (
          <NativeSelectOption key={name} value={i + 1}>
            {name}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      <NativeSelect
        aria-label="Ano"
        className="bg-background [&>select]:h-9"
        value={year}
        onChange={(e) => go(toMonth(Number(e.target.value), monthNumber))}
      >
        {years.map((y) => (
          <NativeSelectOption key={y} value={y}>
            {y}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      <Button
        variant="outline"
        size="icon-lg"
        aria-label="Próximo mês"
        onClick={() => go(shiftMonth(month, 1))}
      >
        <ChevronRightIcon aria-hidden />
      </Button>
    </div>
  );
}
