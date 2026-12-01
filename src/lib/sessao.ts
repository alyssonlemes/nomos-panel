import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { ambiente } from "@/lib/ambiente";

const COOKIE = "nomos_panel_sessao";
const DOZE_HORAS = 12 * 60 * 60 * 1000;
const TRINTA_DIAS = 30 * 24 * 60 * 60 * 1000;

function assinar(corpo: string) {
  return createHmac("sha256", ambiente().panelSecret).update(corpo).digest("base64url");
}

export function tokenDaSessao(duracao = DOZE_HORAS) {
  const expira = Date.now() + duracao;
  const corpo = String(expira);
  return `${corpo}.${assinar(corpo)}`;
}

export function tokenValido(token: string | undefined) {
  if (!token) return false;
  const ponto = token.lastIndexOf(".");
  if (ponto <= 0) return false;
  const corpo = token.slice(0, ponto);
  const mac = token.slice(ponto + 1);
  const esperado = assinar(corpo);
  const a = Buffer.from(mac);
  const b = Buffer.from(esperado);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  return Number(corpo) > Date.now();
}

export async function lerSessao() {
  const jar = await cookies();
  return tokenValido(jar.get(COOKIE)?.value);
}

export async function exigirSessao() {
  if (!(await lerSessao())) redirect("/login");
}

/**
 * Com `manterConectado`, a sessão vale 30 dias e sobrevive ao fechar o
 * navegador. Sem ela, o cookie some ao fechar o navegador e o token expira
 * em 12 horas de qualquer jeito.
 */
export async function gravarSessao(manterConectado = false) {
  const jar = await cookies();
  const duracao = manterConectado ? TRINTA_DIAS : DOZE_HORAS;
  jar.set(COOKIE, tokenDaSessao(duracao), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(manterConectado ? { maxAge: duracao / 1000 } : {}),
  });
}

export async function limparSessao() {
  const jar = await cookies();
  jar.delete(COOKIE);
}
