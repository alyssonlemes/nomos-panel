import Link from "next/link";

import { criarEscritorio } from "@/app/(painel)/escritorios/acoes";
import { reais } from "@/lib/mensalidade";
import { PLANOS } from "@/lib/planos";

export const metadata = { title: "Novo escritório" };

const ERROS: Record<string, string> = {
  invalido: "Confira os campos: nome do escritório com 3 letras ou mais, e-mail válido e senha com 6 caracteres ou mais.",
  email_existe: "Já existe um usuário com este e-mail. Use outro e-mail para o dono.",
  escritorio: "O usuário foi criado, mas o escritório não. Veja em Usuários e tente com outro e-mail, ou fale com o suporte técnico.",
  api: "A API do Nomos não respondeu. Nada foi criado. Tente de novo em instantes.",
};

const campo = "mt-1 block w-full rounded-xl border border-line bg-background px-3.5 py-2.5 outline-none";
const rotulo = "block text-sm";
const legenda = "text-xs uppercase tracking-[0.12em] text-muted";

export default async function NovoEscritorioPage({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams;
  const mensagem = erro ? (ERROS[erro] ?? ERROS.api) : null;

  return (
    <main>
      <Link href="/escritorios" className="link-voltar">
        Escritórios
      </Link>
      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-brand">Operação</p>
      <h1 className="mt-1 text-3xl font-semibold">Novo escritório</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Cria o escritório e o usuário dono, que entra como administrador. Ele acessa o sistema com o e-mail e a senha definidos aqui.
      </p>

      {mensagem && (
        <p className="mt-5 max-w-2xl rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-danger">{mensagem}</p>
      )}

      <form action={criarEscritorio} className="mt-6 grid max-w-2xl gap-4">
        <section className="rounded-2xl border border-line bg-card p-6">
          <h2 className="font-semibold">Escritório</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className={rotulo}>
              <span className={legenda}>Nome</span>
              <input name="escritorio" required minLength={3} maxLength={200} className={campo} />
            </label>
            <label className={rotulo}>
              <span className={legenda}>CNPJ ou CPF (opcional)</span>
              <input name="documento" inputMode="numeric" maxLength={20} className={campo} />
            </label>
          </div>
          <label className={`${rotulo} mt-4`}>
            <span className={legenda}>Plano</span>
            <select name="plano" defaultValue={PLANOS[0].codigo} className={campo}>
              {PLANOS.map((plano) => (
                <option key={plano.codigo} value={plano.codigo}>
                  {plano.nome} — {reais(plano.precoCentavos)} — {plano.usuarios} usuários, {plano.processos} processos
                </option>
              ))}
            </select>
          </label>
        </section>

        <section className="rounded-2xl border border-line bg-card p-6">
          <h2 className="font-semibold">Usuário dono</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className={rotulo}>
              <span className={legenda}>Nome completo</span>
              <input name="nome" required maxLength={200} autoComplete="off" className={campo} />
            </label>
            <label className={rotulo}>
              <span className={legenda}>E-mail de login</span>
              <input name="email" type="email" required autoComplete="off" className={campo} />
            </label>
          </div>
          <label className={`${rotulo} mt-4`}>
            <span className={legenda}>Senha inicial</span>
            <input name="senha" type="password" required minLength={6} autoComplete="new-password" className={campo} />
          </label>
        </section>

        <div>
          <button type="submit" className="rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-strong">
            Criar escritório
          </button>
        </div>
      </form>
    </main>
  );
}
