import type { ContaJurimai, SituacaoJurimai } from "@/lib/jurimai";
import { quando } from "@/lib/formato";
import { reais } from "@/lib/mensalidade";

const PROBLEMAS: Record<Exclude<SituacaoJurimai, "ok">, { titulo: string; fazer: string; link: string }> = {
  sem_saldo: {
    titulo: "A Juri+ está sem saldo",
    fazer: "Coloque saldo no painel da Juri+.",
    link: "Colocar saldo",
  },
  chave_recusada: {
    titulo: "A Juri+ recusou a chave do Nomos",
    fazer: "Gere uma chave nova no painel da Juri+ e troque na API.",
    link: "Abrir a Juri+",
  },
  bloqueada: {
    titulo: "A conta da Juri+ está bloqueada",
    fazer: "Peça a liberação no chat do painel da Juri+.",
    link: "Abrir a Juri+",
  },
};

function plural(total: number, um: string, varios: string) {
  return `${total} ${total === 1 ? um : varios}`;
}

export function AvisoJurimai({ conta }: { conta: ContaJurimai | null }) {
  if (!conta) return null;

  if (conta.situacao === "ok") {
    return (
      <p className="mt-6 text-sm text-muted">
        Juri+ em dia{conta.saldo_centavos != null ? ` · saldo de ${reais(conta.saldo_centavos)}` : ""} · conferido em{" "}
        {quando(conta.conferida_em)}
      </p>
    );
  }

  const problema = PROBLEMAS[conta.situacao];
  return (
    <section
      role="alert"
      className="mt-6 flex flex-col gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div>
        <h2 className="font-semibold text-danger">{problema.titulo}</h2>
        <p className="mt-1 text-sm leading-relaxed">
          Não dá para acompanhar processos novos, e os já acompanhados podem parar de receber avisos.{" "}
          {conta.processos > 0 &&
            `Acompanhados hoje: ${plural(conta.processos, "processo", "processos")} em ${plural(conta.escritorios, "escritório", "escritórios")}. `}
          {problema.fazer}
        </p>
        <p className="mt-2 text-xs text-muted">
          Detectado em {quando(conta.desde)} · última conferência em {quando(conta.conferida_em)}, de hora em hora
        </p>
      </div>
      <a
        href="https://jurimais.com.br/painel"
        target="_blank"
        rel="noreferrer"
        className="shrink-0 rounded-xl bg-ink px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-brand-strong"
      >
        {problema.link}
      </a>
    </section>
  );
}
