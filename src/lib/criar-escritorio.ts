import { ambiente } from "@/lib/ambiente";

export type ErroCriacao = "email_existe" | "api" | "escritorio";

export class FalhaCriacao extends Error {
  constructor(readonly codigo: ErroCriacao) {
    super(codigo);
  }
}

async function chamar<T>(caminho: string, corpo: unknown, token?: string): Promise<{ status: number; dados: T | null }> {
  const resposta = await fetch(`${ambiente().apiUrl}/api/v1${caminho}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(corpo),
    cache: "no-store",
  });
  const dados = (await resposta.json().catch(() => null)) as T | null;
  return { status: resposta.status, dados };
}

/**
 * Cria o dono e o escritório pela API, como faz o cadastro do sistema.
 * A API grava o hash da senha, os perfis padrão e liga o dono como administrador.
 */
export async function criarDonoEEscritorio(dados: {
  escritorio: string;
  documento: string | null;
  nome: string;
  email: string;
  senha: string;
}): Promise<number> {
  const cadastro = await chamar<{ detail?: string }>("/users/register", {
    email: dados.email,
    full_name: dados.nome,
    password: dados.senha,
  });
  if (cadastro.status === 400 && String(cadastro.dados?.detail ?? "").toLowerCase().includes("email")) {
    throw new FalhaCriacao("email_existe");
  }
  if (cadastro.status !== 201) throw new FalhaCriacao("api");

  const login = await chamar<{ access_token?: string }>("/auth/login", {
    email: dados.email,
    password: dados.senha,
  });
  const token = login.dados?.access_token;
  if (login.status !== 200 || !token) throw new FalhaCriacao("escritorio");

  const organizacao = await chamar<{ id?: number }>(
    "/organizations",
    { name: dados.escritorio, document: dados.documento },
    token,
  );
  const id = organizacao.dados?.id;
  if (organizacao.status !== 201 || !id) throw new FalhaCriacao("escritorio");
  return id;
}
