import { DownloadIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { NewTransactionButton } from "@/components/new-transaction-button";
import { PageSkeleton } from "@/components/page-skeleton";
import { TransactionFilters } from "@/components/transaction-filters";
import { Pagination } from "@/components/pagination";
import { TransactionList } from "@/components/transaction-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { monthLabel } from "@/lib/dates";
import { filtersToQuery, parseFilters } from "@/lib/filters";
import { paginate } from "@/lib/paginate";
import { formatCents } from "@/lib/money";
import { summarize } from "@/lib/summary";
import { fetchTransactions } from "@/lib/transactions";

export const metadata: Metadata = { title: "Transações" };

export default function TransactionsPage({ searchParams }: PageProps<"/transacoes">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Transactions searchParams={searchParams} />
    </Suspense>
  );
}

async function Transactions({
  searchParams,
}: Pick<PageProps<"/transacoes">, "searchParams">) {
  const { supabase } = await requireUser();
  const params = await searchParams;
  const filters = parseFilters(params);
  const transactions = await fetchTransactions(supabase, filters);
  const { incomeCents, expenseCents, balanceCents } = summarize(transactions);
  const hasFilters = Boolean(filters.category || filters.search);
  const count = transactions.length;
  const { items, page, totalPages } = paginate(transactions, params.pagina);

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Transações</h1>
          <p className="text-sm text-muted-foreground">{monthLabel(filters.month)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {count > 0 ? (
            <Button asChild variant="outline" size="lg">
              {/* <a> comum: é um download, não uma navegação */}
              <a href={`/transacoes/exportar?${filtersToQuery(filters)}`} download>
                <DownloadIcon aria-hidden />
                Exportar CSV
              </a>
            </Button>
          ) : (
            <Button variant="outline" size="lg" disabled>
              <DownloadIcon aria-hidden />
              Exportar CSV
            </Button>
          )}
          <NewTransactionButton />
        </div>
      </div>

      <TransactionFilters filters={filters} />

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground">
        <span role="status">
          {count} {count === 1 ? "transação" : "transações"}
        </span>
        <span>
          Receitas <strong className="text-foreground">{formatCents(incomeCents)}</strong>
        </span>
        <span>
          Despesas <strong className="text-foreground">{formatCents(expenseCents)}</strong>
        </span>
        <span>
          Saldo <strong className="text-foreground">{formatCents(balanceCents)}</strong>
        </span>
        {hasFilters && (
          <Link
            href={`/transacoes?mes=${filters.month}`}
            className="font-medium text-foreground underline underline-offset-4"
          >
            Limpar filtros
          </Link>
        )}
      </div>

      <Card className="py-0">
        <CardContent className="px-0">
          {count === 0 ? (
            <p className="px-4 py-12 text-center text-muted-foreground">
              {hasFilters
                ? "Nenhuma transação encontrada com esses filtros."
                : "Nenhuma transação neste mês. Cadastre a primeira em “Nova transação”."}
            </p>
          ) : (
            <TransactionList transactions={items} actions />
          )}
        </CardContent>
      </Card>

      <Pagination page={page} totalPages={totalPages} query={filtersToQuery(filters)} />
    </div>
  );
}
