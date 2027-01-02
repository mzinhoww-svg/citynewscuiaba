// Cria o primeiro administrador (ver packages/auth/src/primeiro-acesso.ts). Fechada, responde 404 como se não existisse.
import { clientIp, criarPrimeiroAdmin } from '@ln/auth';
import { getRuntime } from '@ln/auth/runtime';
import { apiError } from '@ln/contracts';
import { z } from 'zod';
import { recusaDeEscrita } from '../_lib/escrita';

export const dynamic = 'force-dynamic';

const Corpo = z.object({ codigo: z.string().max(200), nome: z.string().max(200), email: z.string().max(254), senha: z.string().max(200) }).strict();
const STATUS = { FECHADO: 404, CODIGO_INCORRETO: 403, DADOS_INVALIDOS: 400, MUITAS_TENTATIVAS: 429 } as const;
const resposta = (corpo: unknown, status: number, headers: Record<string, string> = {}) => Response.json(corpo, { status, headers: { 'cache-control': 'no-store', ...headers } });

export async function POST(req: Request): Promise<Response> {
  const recusa = recusaDeEscrita(req);
  if (recusa) return resposta(apiError(recusa.code, recusa.message), recusa.status);
  const rt = getRuntime();
  if (!rt) return resposta(apiError('NOT_CONFIGURED', 'Autenticação não configurada neste ambiente.'), 503);
  const texto = await req.text();
  let corpo: z.infer<typeof Corpo>;
  try {
    if (texto.length > 4_000) throw new Error('grande');
    corpo = Corpo.parse(JSON.parse(texto));
  } catch {
    return resposta(apiError('DADOS_INVALIDOS', 'Preencha todos os campos.'), 400);
  }
  const r = await criarPrimeiroAdmin(rt, corpo, { ip: clientIp(req.headers) });
  if (r.ok) return resposta({ ok: true }, 201);
  const espera: Record<string, string> = r.code === 'MUITAS_TENTATIVAS' ? { 'retry-after': String(Math.max(1, Math.ceil((r.until.getTime() - Date.now()) / 1000))) } : {};
  return resposta(apiError(r.code, r.message), STATUS[r.code], espera);
}
