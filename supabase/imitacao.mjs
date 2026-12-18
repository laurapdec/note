// Imita no Postgres embutido (PGlite) o pouco do Supabase que o esquema usa. Só para testes.
import { PGlite } from '@electric-sql/pglite'
import { readFile } from 'node:fs/promises'

export async function abreBanco() {
  const db = await PGlite.create()
  await db.exec(`
    create role anon; create role authenticated;
    grant usage on schema public to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant execute on functions to anon, authenticated;
    create schema auth; create table auth.users (id uuid primary key default gen_random_uuid(), email text);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated;`)
  const esquema = await readFile(new URL('./esquema.sql', import.meta.url), 'utf8')
  await db.exec(esquema)
  await db.exec(esquema) // rodar duas vezes tem de ser seguro
  return {
    db,
    novoUsuario: async (email) => (await db.query('insert into auth.users (email) values ($1) returning id', [email])).rows[0].id,
    /** Roda como a pessoa logada (ou anônimo, se id for nulo). */
    como: (id, sql, args = []) => db.transaction(async (tx) => {
      await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [id ?? ''])
      await tx.exec(`set local role ${id ? 'authenticated' : 'anon'}`)
      return (await tx.query(sql, args)).rows
    }),
  }
}
