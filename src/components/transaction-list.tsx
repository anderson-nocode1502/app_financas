import { TransactionActions } from "@/components/transaction-actions";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CATEGORY_COLORS, type Category } from "@/lib/categories";
import { formatDate } from "@/lib/dates";
import { formatCents, toCents } from "@/lib/money";
import type { Transaction } from "@/lib/types";
import { cn } from "@/lib/utils";

function Amount({ transaction }: { transaction: Transaction }) {
  const isIncome = transaction.type === "receita";
  return (
    <span
      className={cn(
        "font-medium whitespace-nowrap tabular-nums",
        isIncome ? "text-emerald-700" : "text-red-700",
      )}
    >
      <span className="sr-only">{isIncome ? "Receita" : "Despesa"}: </span>
      {isIncome ? "+" : "−"} {formatCents(toCents(transaction.amount))}
    </span>
  );
}

function CategoryBadge({ category }: { category: Category }) {
  return (
    <Badge variant="outline" className="gap-1.5">
      <span
        className="size-2 rounded-full"
        style={{ backgroundColor: CATEGORY_COLORS[category] }}
        aria-hidden
      />
      {category}
    </Badge>
  );
}

/** Tabela no desktop, lista no celular. `actions` mostra editar/excluir. */
export function TransactionList({
  transactions,
  actions = false,
}: {
  transactions: Transaction[];
  actions?: boolean;
}) {
  return (
    <>
      <ul className="divide-y md:hidden">
        {transactions.map((t) => (
          <li key={t.id} className="flex flex-col gap-1.5 px-4 py-3">
            <div className="flex items-start justify-between gap-3">
              <span className="min-w-0 font-medium break-words">{t.description}</span>
              <Amount transaction={t} />
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-muted-foreground">{formatDate(t.date)}</span>
                <CategoryBadge category={t.category} />
              </div>
              {actions && <TransactionActions transaction={t} />}
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-28 pl-4">Data</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead className={cn("text-right", !actions && "pr-4")}>Valor</TableHead>
              {actions && (
                <TableHead className="w-24 pr-4">
                  <span className="sr-only">Ações</span>
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((t) => (
              <TableRow key={t.id}>
                <TableCell className="pl-4 text-muted-foreground">
                  {formatDate(t.date)}
                </TableCell>
                <TableCell className="max-w-0 truncate font-medium" title={t.description}>
                  {t.description}
                </TableCell>
                <TableCell>
                  <CategoryBadge category={t.category} />
                </TableCell>
                <TableCell className={cn("text-right", !actions && "pr-4")}>
                  <Amount transaction={t} />
                </TableCell>
                {actions && (
                  <TableCell className="pr-4">
                    <TransactionActions transaction={t} />
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
