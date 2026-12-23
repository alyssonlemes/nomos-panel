import Link from "next/link";

import { AvisoJurimai } from "@/components/aviso-jurimai";
import { ErroBanco } from "@/components/erro-banco";
import { Cabecalho, SeloAtivo, SeloMensalidade } from "@/components/listagem";
import { dataCurta, documento } from "@/lib/formato";
import { listarEscritorios } from "@/lib/escritorios";
import { contaJurimai } from "@/lib/jurimai";
import { situacaoMensalidade } from "@/lib/mensalidade";
import { resumoGeral } from "@/lib/resumo";

export const metadata = { title: "Visão geral" };

function Cartao({ titulo, valor, detalhe }: { titulo: string; valor: string; detalhe: string }) {
  return (
    <article className="rounded-2xl border border-line bg-card p-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{titulo}</p>
      <p className="mt-3 text-[1.65rem] font-semibold tracking-tight tabular-nums">{valor}</p>
      <p className="mt-2 text-xs text-muted">{detalhe}</p>
    </article>
  );
}

export default async function VisaoGeralPage() {
  try {
    const [resumo, escritorios, jurimai] = await Promise.all([resumoGeral(), listarEscritorios(), contaJurimai()]);
    const atrasadas = escritorios.filter(
      (linha) => situacaoMensalidade(linha.mensalidade_centavos, linha.mensalidade_dia, linha.pago_em) === "atrasada",
    ).length;

    return (
      <main>
        <Cabecalho
          grupo="Operação"
          titulo="Visão geral"
          texto="Escritórios cadastrados no Nomos, com usuários, clientes e processos. Novos escritórios são abertos em Escritórios, com o usuário dono."
        />

        <AvisoJurimai conta={jurimai} />

        <section className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Cartao
            titulo="Escritórios"
            valor={String(resumo.escritorios)}
            detalhe={atrasadas > 0 ? `${resumo.escritoriosAtivos} ativos · ${atrasadas} em atraso` : `${resumo.escritoriosAtivos} ativos`}
          />
          <Cartao titulo="Usuários" valor={String(resumo.usuarios)} detalhe={`${resumo.usuariosAtivos} ativos`} />
          <Cartao titulo="Clientes" valor={String(resumo.clientes)} detalhe="Em todos os escritórios" />
          <Cartao titulo="Processos" valor={String(resumo.processos)} detalhe={`${resumo.convitesPendentes} convites pendentes`} />
        </section>

        <section className="mt-8 overflow-hidden rounded-2xl border border-line bg-card">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-semibold">Escritórios</h2>
            <Link href="/escritorios" className="text-sm font-medium text-brand hover:text-brand-strong">
              Ver todos
            </Link>
          </div>
          {escritorios.length === 0 ? (
            <p className="px-5 py-8 text-sm text-muted">Nenhum escritório ainda. O primeiro aparece quando alguém cria a organização no Nomos.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="text-muted">
                  <tr>
                    <th className="px-5 py-3 font-medium">Escritório</th>
                    <th className="px-5 py-3 font-medium">Documento</th>
                    <th className="px-5 py-3 font-medium">Mensalidade</th>
                    <th className="px-5 py-3 font-medium">Usuários</th>
                    <th className="px-5 py-3 font-medium">Clientes</th>
                    <th className="px-5 py-3 font-medium">Processos</th>
                    <th className="px-5 py-3 font-medium">Desde</th>
                  </tr>
                </thead>
                <tbody>
                  {escritorios.slice(0, 8).map((linha) => (
                    <tr key={linha.id} className="border-t border-line">
                      <td className="px-5 py-3">
                        <Link href={`/escritorios/${linha.id}`} className="font-medium hover:text-brand">
                          {linha.name}
                        </Link>
                        <SeloAtivo ativo={linha.is_active} empilhado />
                      </td>
                      <td className="px-5 py-3">{documento(linha.document)}</td>
                      <td className="px-5 py-3">
                        <SeloMensalidade situacao={situacaoMensalidade(linha.mensalidade_centavos, linha.mensalidade_dia, linha.pago_em)} />
                      </td>
                      <td className="px-5 py-3 tabular-nums">{linha.usuarios}</td>
                      <td className="px-5 py-3 tabular-nums">{linha.clientes}</td>
                      <td className="px-5 py-3 tabular-nums">{linha.processos}</td>
                      <td className="px-5 py-3">{dataCurta(linha.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    );
  } catch {
    return <ErroBanco />;
  }
}
