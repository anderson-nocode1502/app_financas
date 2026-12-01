import { ArrowDownCircleIcon, ArrowUpCircleIcon, WalletIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatCents } from "@/lib/money";
import type { Summary } from "@/lib/summary";
import { cn } from "@/lib/utils";

export function SummaryCards({ summary }: { summary: Summary }) {
  const cards = [
    {
      label: "Receita Total",
      cents: summary.incomeCents,
      icon: ArrowUpCircleIcon,
      iconClass: "text-emerald-600",
    },
    {
      label: "Despesa Total",
      cents: summary.expenseCents,
      icon: ArrowDownCircleIcon,
      iconClass: "text-red-600",
    },
    {
      label: "Saldo",
      cents: summary.balanceCents,
      icon: WalletIcon,
      iconClass: "text-foreground",
    },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {cards.map(({ label, cents, icon: Icon, iconClass }) => (
        <Card key={label}>
          <CardContent className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-muted-foreground">
              <h2 className="text-sm">{label}</h2>
              <Icon className={cn("size-5", iconClass)} aria-hidden />
            </div>
            <p
              className={cn(
                "text-2xl font-semibold tracking-tight break-words",
                cents < 0 && "text-red-700",
              )}
            >
              {formatCents(cents)}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
