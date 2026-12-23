import { consultar } from "@/lib/db";

export type SituacaoJurimai = "ok" | "sem_saldo" | "chave_recusada" | "bloqueada";

export type ContaJurimai = {
  situacao: SituacaoJurimai;
  saldo_centavos: number | null;
  desde: Date;
  conferida_em: Date;
  processos: number;
  escritorios: number;
};

/**
 * Situação gravada pela API de hora em hora. O painel não chama a Juri+:
 * insistir sem saldo bloqueia a conta. Sem tabela ou sem conferência, devolve null.
 */
export async function contaJurimai(): Promise<ContaJurimai | null> {
  try {
    const [linha] = await consultar<ContaJurimai>(`
      SELECT c.situacao, c.saldo_centavos, c.desde, c.conferida_em, m.processos, m.escritorios
      FROM jurimai_conta c
      CROSS JOIN (
        SELECT COUNT(*)::int AS processos, COUNT(DISTINCT organization_id)::int AS escritorios
        FROM processo_monitoramentos
        WHERE ativo
      ) m
      WHERE c.id = 1
    `);
    return linha ?? null;
  } catch (erro) {
    console.error("Não foi possível ler a situação da Juri+", erro);
    return null;
  }
}
