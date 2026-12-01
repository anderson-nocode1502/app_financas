// Somas são feitas em centavos (inteiros) para evitar erros de ponto flutuante.

/** Maior valor aceito pela coluna numeric(12,2). */
export const MAX_AMOUNT_CENTS = 999_999_999_999;

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function toCents(amount: number): number {
  return Math.round(amount * 100);
}

export function formatCents(cents: number): string {
  return currency.format(cents / 100);
}

/** 123456 -> "1234,56" (usado em formulários e no CSV). */
export function centsToDecimalString(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  return `${sign}${Math.trunc(abs / 100)},${String(abs % 100).padStart(2, "0")}`;
}

/**
 * Interpreta um valor digitado pelo usuário. Aceita "1234", "1.234,56",
 * "1234,5" e "1234.56". Retorna centavos ou null se o texto for inválido.
 * Um ponto seguido de três dígitos é separador de milhar ("1.234" = 1234).
 */
export function parseAmountToCents(input: string): number | null {
  const text = input.replace(/R\$|\s/g, "");
  const brazilian = /^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?$/.exec(text);
  const dotDecimal = /^(\d+)\.(\d{1,2})$/.exec(text);
  const match = brazilian ?? dotDecimal;
  if (!match) return null;

  const integer = Number(match[1].replace(/\./g, ""));
  const fraction = Number((match[2] ?? "").padEnd(2, "0"));
  return integer * 100 + fraction;
}
