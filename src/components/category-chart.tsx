"use client";

import { useState } from "react";
import { Cell, Pie, PieChart } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import {
  CATEGORY_COLORS,
  TRANSACTION_TYPES,
  type TransactionType,
} from "@/lib/categories";
import { formatCents } from "@/lib/money";
import type { CategoryTotal } from "@/lib/summary";
import { cn } from "@/lib/utils";

const TAB_LABELS: Record<TransactionType, string> = {
  despesa: "Despesas",
  receita: "Receitas",
};

const percent = new Intl.NumberFormat("pt-BR", {
  style: "percent",
  maximumFractionDigits: 1,
});

const config: ChartConfig = {};

function ChartTip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: CategoryTotal }>;
}) {
  const item = payload?.[0]?.payload;
  if (!active || !item) return null;
  return (
    <div className="rounded-lg border bg-background px-2.5 py-1.5 text-xs shadow-md">
      <p className="text-muted-foreground">{item.category}</p>
      <p className="font-medium">
        {formatCents(item.cents)} · {percent.format(item.share)}
      </p>
    </div>
  );
}

export function CategoryChart({
  data,
}: {
  data: Record<TransactionType, CategoryTotal[]>;
}) {
  const [type, setType] = useState<TransactionType>("despesa");
  const slices = data[type];
  // A legenda lista do maior para o menor; as fatias mantêm a ordem fixa.
  const ranked = [...slices].sort((a, b) => b.cents - a.cents);

  return (
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <CardTitle>
            <h2>{TAB_LABELS[type]} por categoria</h2>
          </CardTitle>
          <CardDescription>Distribuição no mês selecionado</CardDescription>
        </div>
        <div role="group" aria-label="Tipo do gráfico" className="flex rounded-lg bg-muted p-1">
          {TRANSACTION_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={type === t}
              onClick={() => setType(t)}
              className={cn(
                "cursor-pointer rounded-md px-3 py-1 text-sm font-medium text-muted-foreground",
                type === t && "bg-background text-foreground shadow-sm",
              )}
            >
              {TAB_LABELS[t]}
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {slices.length === 0 ? (
          <p className="py-16 text-center text-muted-foreground">
            Nenhuma {type} neste mês.
          </p>
        ) : (
          <div className="grid items-center gap-4 md:grid-cols-2">
            <ChartContainer config={config} className="mx-auto aspect-square w-full max-w-64">
              <PieChart>
                <ChartTooltip content={<ChartTip />} />
                <Pie
                  data={slices}
                  dataKey="cents"
                  nameKey="category"
                  outerRadius="95%"
                  startAngle={90}
                  endAngle={-270}
                  stroke="#fff"
                  strokeWidth={2}
                  isAnimationActive={false}
                >
                  {slices.map((s) => (
                    <Cell
                      key={s.category}
                      fill={CATEGORY_COLORS[s.category]}
                      // O ChartContainer apaga contornos brancos; reaplica o espaço entre fatias.
                      style={{ stroke: "var(--card)" }}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
            <ul className="divide-y">
              {ranked.map((s) => (
                <li key={s.category} className="flex items-center gap-2 py-2">
                  <span
                    className="size-3 shrink-0 rounded-sm"
                    style={{ backgroundColor: CATEGORY_COLORS[s.category] }}
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1 truncate">{s.category}</span>
                  <span className="tabular-nums">{formatCents(s.cents)}</span>
                  <span className="w-14 text-right text-muted-foreground tabular-nums">
                    {percent.format(s.share)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
