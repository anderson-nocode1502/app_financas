import { describe, expect, it } from "vitest";
import { transactionsToCsv } from "@/lib/csv";
import { currentMonth, isValidDate, monthRange, shiftMonth } from "@/lib/dates";
import { filtersToQuery, parseFilters, toSearchPattern } from "@/lib/filters";
import { centsToDecimalString, parseAmountToCents } from "@/lib/money";
import { summarize, totalsByCategory } from "@/lib/summary";
import { paginate } from "@/lib/paginate";
import type { Transaction } from "@/lib/types";
import { transactionSchema } from "@/lib/validation";

const tx = (over: Partial<Transaction>): Transaction => ({
  id: "1",
  description: "Mercado",
  amount: 10,
  date: "2026-12-01",
  type: "despesa",
  category: "Alimentação",
  ...over,
});

describe("valores", () => {
  it.each([
    ["1234", 123400],
    ["1.234", 123400],
    ["1.234,56", 123456],
    ["1234,5", 123450],
    ["1234.56", 123456],
    ["R$ 0,01", 1],
    ["9.999.999,99", 999999999],
  ])("interpreta %s", (input, cents) => {
    expect(parseAmountToCents(input)).toBe(cents);
  });

  it.each(["", "abc", "-10", "1,234.56", "1,234", "12.34,5", "1e3"])(
    "rejeita %j",
    (input) => {
      expect(parseAmountToCents(input)).toBeNull();
    },
  );

  it("formata centavos para edição e CSV", () => {
    expect(centsToDecimalString(123456)).toBe("1234,56");
    expect(centsToDecimalString(5)).toBe("0,05");
    expect(centsToDecimalString(-150)).toBe("-1,50");
  });
});

describe("datas", () => {
  it("usa o mês do horário de Brasília", () => {
    // 01/12 01:00 UTC ainda é 30/11 no Brasil
    expect(currentMonth(new Date("2026-12-01T01:00:00Z"))).toBe("2026-11");
    expect(currentMonth(new Date("2026-12-01T12:00:00Z"))).toBe("2026-12");
  });

  it("atravessa a virada do ano", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
    expect(monthRange("2026-12")).toEqual({ start: "2026-12-01", end: "2027-01-01" });
  });

  it("rejeita datas inexistentes", () => {
    expect(isValidDate("2028-02-29")).toBe(true);
    expect(isValidDate("2026-02-29")).toBe(false);
    expect(isValidDate("2026-13-01")).toBe(false);
    expect(isValidDate("01/12/2026")).toBe(false);
  });
});

describe("filtros", () => {
  const now = new Date("2026-12-15T12:00:00Z");

  it("ignora parâmetros inválidos", () => {
    expect(parseFilters({ mes: "2026-99", categoria: "Hack" }, now)).toEqual({
      month: "2026-12",
      category: null,
      search: "",
    });
  });

  it("faz o caminho de ida e volta pela URL", () => {
    const filters = {
      month: "2026-03",
      category: "Saúde" as const,
      search: "farmácia & cia",
    };
    const params = Object.fromEntries(new URLSearchParams(filtersToQuery(filters)));
    expect(parseFilters(params, now)).toEqual(filters);
  });

  it("trata curingas da busca como texto", () => {
    expect(toSearchPattern("50%_a\\b")).toBe("%50\\%\\_a\\\\b%");
    expect(toSearchPattern("a*b")).toBe("%a_b%");
  });
});

describe("resumo", () => {
  const list = [
    tx({ amount: 0.1 }),
    tx({ amount: 0.2 }),
    tx({ amount: 0.7, category: "Lazer" }),
    tx({ amount: 5000, type: "receita", category: "Salário" }),
  ];

  it("soma sem erro de ponto flutuante", () => {
    expect(summarize(list)).toEqual({
      incomeCents: 500000,
      expenseCents: 100,
      balanceCents: 499900,
    });
  });

  it("agrupa por categoria", () => {
    expect(totalsByCategory(list, "despesa")).toEqual([
      { category: "Alimentação", cents: 30, share: 0.3 },
      { category: "Lazer", cents: 70, share: 0.7 },
    ]);
    expect(totalsByCategory([], "receita")).toEqual([]);
  });
});

describe("paginação", () => {
  const list = Array.from({ length: 120 }, (_, i) => i);

  it("separa em páginas de 50", () => {
    const result = paginate(list, "3");
    expect(result).toMatchObject({ page: 3, totalPages: 3 });
    expect(result.items).toHaveLength(20);
  });

  it.each([undefined, "abc", "0", "-2", "1.5"])("usa a página 1 para %j", (value) => {
    expect(paginate(list, value).page).toBe(1);
  });

  it("volta para a última página quando o número passa do fim", () => {
    expect(paginate(list, "99").page).toBe(3);
    expect(paginate([], "2")).toEqual({ items: [], page: 1, totalPages: 1 });
  });
});

describe("CSV", () => {
  it("gera o arquivo no padrão do Excel em português", () => {
    const csv = transactionsToCsv([tx({ amount: 1234.5, description: 'Loja "A"; filial' })]);
    expect(csv).toBe(
      "﻿Data;Descrição;Tipo;Categoria;Valor (R$)\r\n" +
        '01/12/2026;"Loja ""A""; filial";Despesa;Alimentação;1234,50\r\n',
    );
  });

  it.each(["=1+1", "+55", "-x", "@cmd"])("neutraliza fórmula %s", (description) => {
    expect(transactionsToCsv([tx({ description })])).toContain(`;'${description};`);
  });
});

describe("validação de transação", () => {
  const valid = {
    description: "  Aluguel ",
    amount: "1.500,00",
    date: "2026-12-05",
    type: "despesa",
    category: "Moradia",
  };

  it("normaliza os dados", () => {
    expect(transactionSchema.parse(valid)).toEqual({
      ...valid,
      description: "Aluguel",
      amount: 1500,
    });
  });

  it.each([
    ["description", "   "],
    ["amount", "0"],
    ["amount", "99.999.999.999,00"],
    ["date", "2026-02-30"],
    ["type", "outro"],
    ["category", "Salário"], // categoria de receita em uma despesa
  ])("rejeita %s = %j", (field, value) => {
    const result = transactionSchema.safeParse({ ...valid, [field]: value });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path[0]).toBe(field);
  });
});
