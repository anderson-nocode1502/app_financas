// Executa a migração real em um PostgreSQL embutido (PGlite) e verifica as
// regras de segurança. O schema "auth" abaixo imita o mínimo do Supabase.
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CATEGORIES } from "@/lib/categories";

const ANA = "11111111-1111-1111-1111-111111111111";
const BIA = "22222222-2222-2222-2222-222222222222";

const db = new PGlite();

async function actAs(userId: string | null) {
  await db.exec(`reset role; set request.jwt.claim.sub = '${userId ?? ""}';`);
  await db.exec(`set role ${userId ? "authenticated" : "anon"};`);
}

function insert(fields: Record<string, unknown> = {}) {
  const row = {
    description: "Mercado",
    amount: 10.5,
    date: "2026-12-01",
    type: "despesa",
    category: "Alimentação",
    ...fields,
  };
  const keys = Object.keys(row);
  return db.query<{ id: string; user_id: string }>(
    `insert into public.transactions (${keys.join(",")})
     values (${keys.map((_, i) => `$${i + 1}`).join(",")})
     returning id, user_id`,
    Object.values(row),
  );
}

beforeAll(async () => {
  await db.exec(`
    create role anon nologin;
    create role authenticated nologin;
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema public, auth to anon, authenticated;
    -- Simula as permissões amplas que projetos Supabase concedem por padrão
    alter default privileges in schema public grant all on tables to anon, authenticated;
    insert into auth.users values ('${ANA}'), ('${BIA}');
  `);
  const dir = new URL("../supabase/migrations/", import.meta.url);
  for (const file of readdirSync(dir).sort()) {
    await db.exec(readFileSync(new URL(file, dir), "utf8"));
  }
});

afterAll(() => db.close());

describe("Row Level Security", () => {
  let anaId: string;

  it("preenche user_id com o usuário autenticado", async () => {
    await actAs(ANA);
    const { rows } = await insert();
    expect(rows[0].user_id).toBe(ANA);
    anaId = rows[0].id;
  });

  it("impede criar registro em nome de outra pessoa", async () => {
    await actAs(BIA);
    await expect(insert({ user_id: ANA })).rejects.toThrow(/row-level security/);
  });

  it("não deixa outro usuário ler, alterar ou excluir", async () => {
    await actAs(BIA);
    const read = await db.query("select * from public.transactions");
    const updated = await db.query(
      "update public.transactions set amount = 1 where id = $1 returning id",
      [anaId],
    );
    const deleted = await db.query(
      "delete from public.transactions where id = $1 returning id",
      [anaId],
    );
    expect([read.rows, updated.rows, deleted.rows]).toEqual([[], [], []]);
  });

  it("impede transferir um registro para outro usuário", async () => {
    await actAs(ANA);
    await expect(
      db.query("update public.transactions set user_id = $1 where id = $2", [BIA, anaId]),
    ).rejects.toThrow(/row-level security/);
  });

  it("nega acesso a visitantes anônimos", async () => {
    await actAs(null);
    await expect(db.query("select * from public.transactions")).rejects.toThrow(
      /permission denied/,
    );
  });

  it("não deixa usuários logados esvaziarem a tabela com truncate", async () => {
    await actAs(BIA);
    await expect(db.exec("truncate public.transactions")).rejects.toThrow(
      /permission denied/,
    );
  });

  it("permite ao dono atualizar e excluir", async () => {
    await actAs(ANA);
    const updated = await db.query<{ amount: string }>(
      "update public.transactions set amount = 99.9 where id = $1 returning amount",
      [anaId],
    );
    expect(updated.rows).toEqual([{ amount: "99.90" }]);
    const deleted = await db.query(
      "delete from public.transactions where id = $1 returning id",
      [anaId],
    );
    expect(deleted.rows).toHaveLength(1);
  });
});

describe("restrições da tabela", () => {
  it.each([
    { amount: 0 },
    { amount: -5 },
    { type: "outro" },
    { category: "Inexistente" },
    { description: "   " },
    { description: "x".repeat(121) },
  ])("rejeita %j", async (fields) => {
    await actAs(ANA);
    await expect(insert(fields)).rejects.toThrow(/check constraint/);
  });

  it("aceita todas as categorias definidas no app", async () => {
    await actAs(ANA);
    for (const category of CATEGORIES) {
      await expect(insert({ category })).resolves.toBeDefined();
    }
  });
});
