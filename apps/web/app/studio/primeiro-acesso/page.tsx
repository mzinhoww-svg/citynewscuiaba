// Primeiro acesso ao painel: só existe com o código no ambiente e enquanto não há administrador com 2º fator. Fora disso, vai para a entrada.
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { primeiroAcessoAberto } from '@ln/auth';
import { getRuntime } from '@ln/auth/runtime';
import { PrimeiroAcessoForm } from './PrimeiroAcessoForm';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Primeiro acesso', robots: { index: false, follow: false } };

async function aberto(): Promise<boolean> {
  try {
    const rt = getRuntime();
    return rt ? await primeiroAcessoAberto(rt.db) : false;
  } catch {
    return false;
  }
}

export default async function PrimeiroAcessoPage() {
  if (!(await aberto())) redirect('/studio/entrar');
  return (
    <main className="st-entrada" id="conteudo">
      <div className="st-entrada__cartao" data-primeiro-acesso>
        <div className="st-entrada__marca">
          {/* SVG estático da marca (sem otimização de imagem do Next) */}
          <img className="st-entrada__logo" src="/brand/logo-sobre-claro.svg" alt="CityNews" width={147} height={32} />
          <span className="st-entrada__produto">Painel CityNews</span>
        </div>
        <PrimeiroAcessoForm />
      </div>
    </main>
  );
}
