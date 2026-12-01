import { TYPE_LABELS } from "./categories";
import { formatDate } from "./dates";
import { centsToDecimalString, toCents } from "./money";
import type { Transaction } from "./types";

// Separador ";" e vírgula decimal: o padrão que o Excel em português abre
// corretamente. O BOM faz os acentos serem lidos como UTF-8.
const SEPARATOR = ";";
const BOM = "﻿";

function escapeCell(value: string): string {
  // Impede que planilhas interpretem o texto como fórmula (CSV injection).
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[";\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function transactionsToCsv(transactions: Transaction[]): string {
  const header = ["Data", "Descrição", "Tipo", "Categoria", "Valor (R$)"];
  const rows = transactions.map((t) => [
    formatDate(t.date),
    escapeCell(t.description),
    TYPE_LABELS[t.type],
    t.category,
    centsToDecimalString(toCents(t.amount)),
  ]);
  return BOM + [header, ...rows].map((r) => r.join(SEPARATOR)).join("\r\n") + "\r\n";
}
