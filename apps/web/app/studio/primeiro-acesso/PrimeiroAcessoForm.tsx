'use client';

// Três passos: código + dados, aplicativo autenticador, códigos de recuperação. A senha nunca vai para estado do React, URL ou armazenamento:
// é lida do campo no envio, usada nas três chamadas seguidas e apagada do campo. A chave do autenticador e os códigos só vivem na memória da página.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import qrcode from 'qrcode-generator';
import { limparCodigo } from '@/lib/studio/login';

interface Ativacao { uri: string; chave: string; codigos: string[] }

async function postar(url: string, corpo: Record<string, unknown>): Promise<{ status: number; corpo: Record<string, unknown> | null }> {
  try {
    const r = await fetch(url, { method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) });
    return { status: r.status, corpo: (await r.json().catch(() => null)) as Record<string, unknown> | null };
  } catch {
    return { status: 0, corpo: null };
  }
}
const mensagem = (r: { status: number; corpo: Record<string, unknown> | null }): string => {
  const m = (r.corpo?.error as { message?: unknown } | undefined)?.message;
  return r.status === 0 ? 'Sem conexão. Tente de novo.' : typeof m === 'string' ? m : 'Não foi possível concluir. Tente de novo.';
};

function Qr({ uri }: { uri: string }) {
  const q = qrcode(0, 'M');
  q.addData(uri);
  q.make();
  const n = q.getModuleCount();
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  return (
    <svg className="st-primeiro__qr" viewBox={`-4 -4 ${n + 8} ${n + 8}`} role="img" aria-label="Código QR para o aplicativo autenticador" shapeRendering="crispEdges">
      <rect x={-4} y={-4} width={n + 8} height={n + 8} fill="white" />
      <path d={d} fill="black" />
    </svg>
  );
}

const TITULOS = {
  dados: ['Primeiro acesso', 'Crie a conta de administrador do CityNews. Esta página deixa de existir assim que a conta estiver pronta.'],
  aplicativo: ['Verificação em duas etapas', 'Leia o código com o aplicativo autenticador do celular (Google Authenticator, por exemplo) e digite os 6 dígitos que ele mostrar.'],
  codigos: ['Guarde os códigos de recuperação', 'Eles servem para entrar se você perder o celular. Cada um vale uma vez e eles não aparecem de novo.'],
} as const;
type Passo = keyof typeof TITULOS;

export function PrimeiroAcessoForm() {
  const [passo, setPasso] = useState<Passo>('dados');
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [pronto, setPronto] = useState(false);
  const [ativacao, setAtivacao] = useState<Ativacao | null>(null);
  const [guardei, setGuardei] = useState(false);
  const tituloRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => setPronto(true), []);
  useEffect(() => { if (passo !== 'dados') tituloRef.current?.focus(); }, [passo]);

  async function criar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando) return;
    const form = e.currentTarget;
    const v = (n: string) => (form.elements.namedItem(n) as HTMLInputElement).value;
    const email = v('username').trim();
    const senha = v('new-password');
    if (senha !== v('confirm-password')) { setErro('As senhas não conferem.'); return; }
    setErro(null);
    setEnviando(true);
    try {
      const c = await postar('/api/primeiro-acesso', { codigo: v('codigo'), nome: v('name'), email, senha });
      if (c.status !== 201) { setErro(mensagem(c)); return; }
      const s = await postar('/api/auth/sign-in/email', { email, password: senha });
      const a = s.status === 200 ? await postar('/api/auth/two-factor/enable', { password: senha }) : s;
      const uri = a.corpo?.totpURI;
      const codigos = a.corpo?.backupCodes;
      if (a.status !== 200 || typeof uri !== 'string' || !Array.isArray(codigos)) { setErro('A conta foi criada, mas a verificação em duas etapas não abriu. Envie o formulário de novo.'); return; }
      form.reset();
      setAtivacao({ uri, chave: (new URL(uri).searchParams.get('secret') ?? '').replace(/(.{4})/g, '$1 ').trim(), codigos: codigos.map(String) });
      setPasso('aplicativo');
    } finally {
      setEnviando(false);
    }
  }

  async function confirmar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando) return;
    const campo = e.currentTarget.elements.namedItem('code') as HTMLInputElement;
    const code = limparCodigo(campo.value);
    if (code.length !== 6) { setErro('Informe os 6 dígitos do aplicativo.'); return; }
    setErro(null);
    setEnviando(true);
    const r = await postar('/api/auth/two-factor/verify-totp', { code });
    setEnviando(false);
    campo.value = '';
    if (r.status === 200) setPasso('codigos');
    else setErro(r.status === 429 ? 'Muitas tentativas. Aguarde alguns minutos.' : r.status === 0 ? 'Sem conexão. Tente de novo.' : 'Código recusado. Espere o aplicativo mostrar um novo e tente outra vez.');
  }

  const [titulo, texto] = TITULOS[passo];
  return (
    <div data-passo={passo}>
      <h1 ref={tituloRef} tabIndex={-1}>{titulo}</h1>
      <p className="st-entrada__texto">{texto}</p>
      {erro && <div className="st-alert err" role="alert">{erro}</div>}
      {passo === 'dados' && (
        <form onSubmit={criar} method="post" aria-label="Primeiro acesso" noValidate>
          <div className="st-field"><label htmlFor="pa-codigo">Código de primeiro acesso</label><input id="pa-codigo" name="codigo" type="password" autoComplete="off" required /></div>
          <div className="st-field"><label htmlFor="pa-nome">Nome</label><input id="pa-nome" name="name" type="text" autoComplete="name" maxLength={80} required /></div>
          <div className="st-field"><label htmlFor="pa-email">E-mail</label><input id="pa-email" name="username" type="email" inputMode="email" autoComplete="username" autoCapitalize="none" spellCheck={false} required /></div>
          <div className="st-field"><label htmlFor="pa-senha">Senha (16 caracteres ou mais)</label><input id="pa-senha" name="new-password" type="password" autoComplete="new-password" minLength={16} required /></div>
          <div className="st-field"><label htmlFor="pa-senha2">Repita a senha</label><input id="pa-senha2" name="confirm-password" type="password" autoComplete="new-password" required /></div>
          <button className="st-btn" type="submit" disabled={!pronto || enviando} aria-busy={enviando}>{enviando ? 'Criando…' : 'Criar conta'}</button>
        </form>
      )}
      {passo === 'aplicativo' && ativacao && (
        <form onSubmit={confirmar} method="post" aria-label="Verificação em duas etapas" noValidate>
          <Qr uri={ativacao.uri} />
          <p className="st-entrada__texto">Está no celular? <a href={ativacao.uri}>Abrir no aplicativo</a> ou digite a chave <code className="st-primeiro__chave">{ativacao.chave}</code></p>
          <div className="st-field"><label htmlFor="pa-code">Código de 6 dígitos</label><input id="pa-code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required /></div>
          <button className="st-btn" type="submit" disabled={enviando} aria-busy={enviando}>{enviando ? 'Conferindo…' : 'Confirmar'}</button>
        </form>
      )}
      {passo === 'codigos' && ativacao && (
        <div>
          <ul className="st-primeiro__codigos">{ativacao.codigos.map((c) => <li key={c}><code>{c}</code></li>)}</ul>
          <label className="st-primeiro__guardei"><input type="checkbox" checked={guardei} onChange={(e) => setGuardei(e.target.checked)} /> Guardei os códigos em lugar seguro</label>
          <button className="st-btn" type="button" disabled={!guardei} onClick={() => window.location.assign('/studio/entrar')}>Abrir o painel</button>
        </div>
      )}
    </div>
  );
}
