import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Pagination({
  page,
  totalPages,
  query,
}: {
  page: number;
  totalPages: number;
  /** Filtros atuais, já codificados para a URL */
  query: string;
}) {
  if (totalPages <= 1) return null;
  const href = (target: number) => `/transacoes?${query}&pagina=${target}`;

  return (
    <nav aria-label="Paginação" className="flex items-center justify-center gap-3">
      {page > 1 ? (
        <Button asChild variant="outline" size="lg">
          <Link href={href(page - 1)}>
            <ChevronLeftIcon aria-hidden />
            Anterior
          </Link>
        </Button>
      ) : (
        <Button variant="outline" size="lg" disabled>
          <ChevronLeftIcon aria-hidden />
          Anterior
        </Button>
      )}
      <span className="text-sm text-muted-foreground">
        Página {page} de {totalPages}
      </span>
      {page < totalPages ? (
        <Button asChild variant="outline" size="lg">
          <Link href={href(page + 1)}>
            Próxima
            <ChevronRightIcon aria-hidden />
          </Link>
        </Button>
      ) : (
        <Button variant="outline" size="lg" disabled>
          Próxima
          <ChevronRightIcon aria-hidden />
        </Button>
      )}
    </nav>
  );
}
