import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CategoryChart } from "@/components/category-chart";
import { MonthPicker } from "@/components/month-picker";
import { NewTransactionButton } from "@/components/new-transaction-button";
import { PageSkeleton } from "@/components/page-skeleton";
import { SummaryCards } from "@/components/summary-cards";
import { TransactionList } from "@/components/transaction-list";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { monthLabel } from "@/lib/dates";
import { parseFilters } from "@/lib/filters";
import { summarize, totalsByCategory } from "@/lib/summary";
import { fetchTransactions } from "@/lib/transactions";

export const metadata: Metadata = { title: "Dashboard" };

const RECENT_COUNT = 5;

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}

async function Dashboard({
  searchParams,
}: Pick<PageProps<"/dashboard">, "searchParams">) {
  const { supabase } = await requireUser();
  // O dashboard considera apenas o mês; os demais filtros são da lista.
  const { month } = parseFilters(await searchParams);
  const transactions = await fetchTransactions(supabase, {
    month,
    category: null,
    search: "",
  });

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Resumo de {monthLabel(month).toLowerCase()}</p>
        </div>
        <NewTransactionButton />
      </div>
      <div className="w-full sm:w-fit">
        <MonthPicker month={month} />
      </div>
      <SummaryCards summary={summarize(transactions)} />
      <CategoryChart
        data={{
          despesa: totalsByCategory(transactions, "despesa"),
          receita: totalsByCategory(transactions, "receita"),
        }}
      />
      <Card className="pb-0">
        <CardHeader>
          <CardTitle>
            <h2>Últimas transações</h2>
          </CardTitle>
          <CardAction>
            <Button asChild variant="link">
              <Link href={`/transacoes?mes=${month}`}>Ver todas</Link>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="px-0">
          {transactions.length === 0 ? (
            <p className="px-4 pb-6 text-center text-muted-foreground">
              Nenhuma transação neste mês. Cadastre a primeira em “Nova transação”.
            </p>
          ) : (
            <TransactionList transactions={transactions.slice(0, RECENT_COUNT)} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
