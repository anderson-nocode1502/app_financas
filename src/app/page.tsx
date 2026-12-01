import {
  ArrowRightIcon,
  ChartPieIcon,
  DownloadIcon,
  ListChecksIcon,
  SearchIcon,
  ShieldCheckIcon,
  SmartphoneIcon,
} from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { SummaryCards } from "@/components/summary-cards";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const FEATURES = [
  {
    icon: ListChecksIcon,
    title: "Receitas e despesas",
    text: "Registre cada movimentação em segundos, com data, valor e categoria.",
  },
  {
    icon: ChartPieIcon,
    title: "Dashboard visual",
    text: "Veja o saldo do mês e para onde vai o dinheiro em um gráfico por categoria.",
  },
  {
    icon: SearchIcon,
    title: "Busca e filtros",
    text: "Encontre qualquer lançamento por mês, categoria ou descrição.",
  },
  {
    icon: DownloadIcon,
    title: "Exportação CSV",
    text: "Leve os dados filtrados para o Excel ou o Google Planilhas.",
  },
  {
    icon: SmartphoneIcon,
    title: "No celular e no computador",
    text: "A interface se adapta a qualquer tamanho de tela.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Seus dados são só seus",
    text: "Acesso com e-mail e senha; cada conta enxerga apenas os próprios registros.",
  },
];

export default function LandingPage() {
  return (
    <>
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-4">
        <Logo />
        <nav className="flex gap-2">
          <Button asChild variant="ghost" size="lg">
            <Link href="/login">Entrar</Link>
          </Button>
          <Button asChild size="lg" className="hidden sm:inline-flex">
            <Link href="/cadastro">Criar conta</Link>
          </Button>
        </nav>
      </header>

      <main className="flex-1">
        <section className="mx-auto flex max-w-3xl flex-col items-center gap-5 px-4 py-16 text-center sm:py-24">
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Suas finanças claras, em um só lugar
          </h1>
          <p className="max-w-xl text-lg text-pretty text-muted-foreground">
            Chega de juntar extratos, planilhas e anotações. Registre receitas e
            despesas e acompanhe o resultado do mês de um jeito simples e visual.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild className="h-11 px-5 text-base">
              <Link href="/cadastro">
                Começar agora
                <ArrowRightIcon aria-hidden />
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-11 px-5 text-base">
              <Link href="/login">Já tenho conta</Link>
            </Button>
          </div>
        </section>

        <section aria-label="Exemplo do resumo mensal" className="mx-auto max-w-4xl px-4">
          <div className="rounded-2xl border bg-muted/40 p-4">
            <p className="mb-3 text-center text-xs text-muted-foreground">
              Exemplo ilustrativo do resumo mensal
            </p>
            <SummaryCards
              summary={{ incomeCents: 650000, expenseCents: 412750, balanceCents: 237250 }}
            />
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-16">
          <h2 className="mb-8 text-center text-2xl font-semibold tracking-tight">
            Tudo o que você precisa para se organizar
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <Card key={title}>
                <CardHeader>
                  <Icon className="mb-2 size-5" aria-hidden />
                  <CardTitle>
                    <h3>{title}</h3>
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground">{text}</CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        Meu Financeiro — controle financeiro pessoal
      </footer>
    </>
  );
}
