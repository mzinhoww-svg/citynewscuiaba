import { describe, expect, it } from 'vitest';
import { checkImage } from '../../rules/rules';
import { DP126_BASIS } from '../../rules/rules';
import { bankable, bankEntryFromDecision, bankEntryFromPortal, bankImageDecision, imageTagsFor, looksLikeNonPhoto, normalizeImageUrl, parseImageVerdict, pickBankImage, rankBankImages, type BankImage } from '../index';

const idOf = (u: string) => `id:${u}`;
const img = (id: string, tags: string[], extra: Partial<BankImage> = {}): BankImage => ({
  id, url: `https://cdn.example/${id}.jpg`, credit: 'Reprodução/Fonte', creditLink: 'https://fonte.example/materia', basis: { ...DP126_BASIS },
  alt: null, tags, editoria: null, sourceId: 'fonte-x', useCount: 0, lastUsedAt: null, ...extra,
});

describe('banco de imagens: etiquetas', () => {
  it('tira editoria, marcas e temas da manchete e do resumo', () => {
    const t = imageTagsFor({ editoria: 'cuiaba', headline: 'Sinop e Rondonópolis abrem obras de pavimentação', resumo: 'A Energisa amplia a rede perto do hospital.', sourceId: 'hnt' });
    expect(t).toEqual(expect.arrayContaining(['editoria:cuiaba', 'marca:sinop', 'marca:rondonopolis', 'marca:energisa', 'tema:obra', 'tema:saude', 'fonte:hnt']));
  });

  it('palavra comum não vira marca: sorriso, rumo, dourado, operário', () => {
    const t = imageTagsFor({ headline: 'Com sorriso no rosto, operário muda de rumo e ganha troféu dourado', editoria: 'interior' });
    expect(t.filter((x) => x.startsWith('marca:'))).toEqual([]);
    expect(imageTagsFor({ headline: 'Dourado e Mixto jogam em Sorriso (MT) com patrocínio da Rumo', editoria: 'esportes' }))
      .toEqual(expect.arrayContaining(['marca:cuiaba-ec', 'marca:mixto', 'marca:sorriso', 'marca:rumo']));
  });
});

describe('banco de imagens: o que entra', () => {
  it('só https com crédito e link; logotipo, padrão do site e imagem do próprio portal ficam de fora', () => {
    expect(bankable({ url: 'https://cdn.example/foto.jpg', credit: 'Reprodução/X', creditLink: 'https://x.example' })).toBe(true);
    expect(bankable({ url: 'http://cdn.example/foto.jpg', credit: 'X', creditLink: 'https://x.example' })).toBe(false);
    expect(bankable({ url: 'https://cdn.example/assets/logo-site.png', credit: 'X', creditLink: 'https://x.example' })).toBe(false);
    expect(bankable({ url: 'https://cdn.example/og-default.png', credit: 'X', creditLink: 'https://x.example' })).toBe(false);
    expect(bankable({ url: 'https://cdn.example/foto.jpg', credit: '', creditLink: 'https://x.example' })).toBe(false);
    expect(bankable({ url: 'https://citynews.sp1.vertraweb.app/og/editoria-cuiaba.png', credit: 'X', creditLink: 'https://x.example' }, ['citynews.sp1.vertraweb.app'])).toBe(false);
    expect(normalizeImageUrl('https://CDN.example/a.jpg#x')).toBe('https://cdn.example/a.jpg');
  });

  it('da matéria da Fábrica: só foto de fonte com base de direito; ilustração e "sem imagem" não entram', () => {
    const base = { articleId: 'a1', editoria: 'politica', headline: 'Sinop inaugura viaduto', resumo: 'Obra levou 24 meses.' };
    const e = bankEntryFromDecision({ ...base, image: { mode: 'source_image', sourceId: 'livelo-ri', url: 'https://img.livelo.com.br/foto.jpg', credit: 'Divulgação/Livelo', creditLink: 'https://livelo.com.br/n', basis: { ...DP126_BASIS } } }, idOf);
    expect(e).toMatchObject({ id: 'id:https://img.livelo.com.br/foto.jpg', origin: 'materia', firstArticleId: 'a1', editoria: 'politica', sourceId: 'livelo-ri' });
    expect(e!.tags).toEqual(expect.arrayContaining(['editoria:politica', 'marca:sinop', 'tema:obra', 'fonte:livelo-ri']));
    expect(bankEntryFromDecision({ ...base, image: { mode: 'none', reason: 'x' } }, idOf)).toBeNull();
    expect(bankEntryFromDecision({ ...base, image: { mode: 'source_image', sourceId: 's', url: 'https://x.example/f.jpg', credit: 'X', creditLink: 'https://x.example', basis: null } }, idOf)).toBeNull();
  });

  it('da matéria do portal: base registrada entra; ilustração gerada e base pendente não', () => {
    const a = { id: 'p1', slug: 'smiles-promo', editoria: 'cuiaba', titulo: 'Rondonópolis abre festival', resumo: null };
    const ok = bankEntryFromPortal({ ...a, imagem: { url: 'https://cdn.example/smiles.jpg', origem: 'fonte_terceiro', credito: 'Divulgação/Smiles', link: 'https://smiles.com.br', baseDeDireito: 'excecao_validada' } }, idOf);
    expect(ok).toMatchObject({ credit: 'Divulgação/Smiles', basis: { kind: 'validated_exception' } });
    expect(ok!.tags).toContain('marca:rondonopolis');
    expect(bankEntryFromPortal({ ...a, imagem: { url: 'https://cdn.example/i.png', origem: 'ilustracao_gerada', credito: 'CityNews', baseDeDireito: 'gerada_ia' } }, idOf)).toBeNull();
    expect(bankEntryFromPortal({ ...a, imagem: { url: 'https://cdn.example/s.jpg', origem: 'fonte_terceiro', credito: 'X', link: 'https://x.example', baseDeDireito: 'pendente' } }, idOf)).toBeNull();
    expect(bankEntryFromPortal({ ...a, imagem: null }, idOf)).toBeNull();
  });
});

describe('banco de imagens: escolha', () => {
  const now = new Date('2026-12-07T12:00:00Z');

  it('nunca usa a foto de outra marca', () => {
    const p = pickBankImage([img('rondonopolis', ['marca:rondonopolis', 'editoria:cuiaba', 'tema:obra'])], ['marca:sinop', 'editoria:cuiaba', 'tema:obra'], now);
    expect(p).toBeNull();
  });

  it('prefere a foto da mesma marca; sem ela, uma genérica com tema e editoria em comum', () => {
    const pool = [img('generica', ['editoria:cuiaba', 'tema:obra']), img('sinop', ['marca:sinop', 'editoria:cuiaba'])];
    expect(pickBankImage(pool, ['marca:sinop', 'editoria:cuiaba', 'tema:obra'], now)?.image.id).toBe('sinop');
    expect(pickBankImage(pool, ['editoria:cuiaba', 'tema:obra'], now)?.image.id).toBe('generica');
  });

  it('último recurso: foto genérica da mesma editoria (nunca foto de marca nem de outra editoria)', () => {
    expect(pickBankImage([img('g', ['editoria:cuiaba'])], ['editoria:economia'], now)).toBeNull();
    expect(pickBankImage([img('m', ['editoria:economia', 'marca:sinop'])], ['editoria:economia'], now)).toBeNull();
    expect(pickBankImage([img('g', ['editoria:economia', 'tema:turismo'])], ['editoria:economia'], now)).toMatchObject({ image: { id: 'g' }, strong: false });
  });

  it('casamento forte vence o último recurso, mesmo que a foto forte seja mais usada', () => {
    const forte = img('forte', ['marca:sinop', 'editoria:cuiaba'], { useCount: 9 });
    const fraca = img('fraca', ['editoria:cuiaba', 'tema:turismo']);
    expect(pickBankImage([fraca, forte], ['marca:sinop', 'editoria:cuiaba', 'tema:obra'], now)).toMatchObject({ image: { id: 'forte' }, strong: true });
    // matéria de marca e foto genérica sem tema em comum: só como último recurso
    expect(pickBankImage([fraca], ['marca:sinop', 'editoria:cuiaba', 'tema:obra'], now)).toMatchObject({ image: { id: 'fraca' }, strong: false });
  });

  it('desempate: a menos usada; foto usada nas últimas 24 h só se não houver outra', () => {
    const tags = ['marca:cuiaba', 'tema:aeroporto'];
    const a = img('a', tags, { useCount: 1, lastUsedAt: '2026-12-07T10:00:00Z' });
    const b = img('b', tags, { useCount: 5, lastUsedAt: '2026-12-01T10:00:00Z' });
    const c = img('c', tags, { useCount: 2, lastUsedAt: '2026-12-02T10:00:00Z' });
    expect(pickBankImage([a, b, c], tags, now)?.image.id).toBe('c');
    expect(pickBankImage([a], tags, now)?.image.id).toBe('a');
  });

  it('a decisão do banco passa no gate de imagem com o crédito e a base da origem', () => {
    const d = bankImageDecision(img('x', ['marca:sinop']));
    expect(d).toMatchObject({ mode: 'source_image', credit: 'Reprodução/Fonte', creditLink: 'https://fonte.example/materia', alt: 'Imagem de arquivo (Reprodução/Fonte)' });
    expect(checkImage(d).verdict).toBe('pass');
  });
});

describe('banco de imagens: arte de evento x matéria de outro assunto', () => {
  const aviao = imageTagsFor({ editoria: 'esportes', headline: 'Passageiros são orientados a chegar mais cedo ao aeroporto de Sinop', resumo: 'Com obra na pista, embarque próximo pede folga, e a Justiça acompanha o caso.' });
  const forum = img('forum', imageTagsFor({ editoria: 'esportes', headline: 'Conheça os nomes do congresso de turismo de 2027', resumo: 'Evento debate Justiça e turismo.' }));

  it('arte de evento não ilustra matéria que não é de evento', () => {
    expect(forum.tags).toContain('tema:evento');
    expect(rankBankImages([forum], aviao)).toEqual([]);
    expect(pickBankImage([forum], imageTagsFor({ editoria: 'esportes', headline: 'Congresso de turismo reúne agentes em São Paulo' }))).not.toBeNull();
  });

  it('tema abstrato (justiça) não basta para casar foto genérica com matéria de marca; tema visual (aeroporto) basta', () => {
    const tech = img('tech', ['editoria:esportes', 'tema:justica']);
    const aero = img('aero', ['editoria:esportes', 'tema:aeroporto']);
    const ranked = rankBankImages([tech, aero], aviao);
    expect(ranked[0]!.image.id).toBe('aero');
    expect(ranked[0]!.strong).toBe(true);
    expect(ranked.find((p) => p.image.id === 'tech')?.strong ?? false).toBe(false);
  });

  it('endereço de banner/cartaz não é foto', () => {
    expect(looksLikeNonPhoto('https://admin.example/thumb/?source=media/2026/11/banner-forum-2027.jpg')).toBe(true);
    expect(looksLikeNonPhoto('https://admin.panrotas.com.br/media/thumb/cropper/permalink/fix/1200,675/?source=media-files-original/2026/04/16/x-a321xlr.jpg')).toBe(false);
  });
});

describe('checagem de relevância: leitura do veredito', () => {
  it('lê os três vereditos e ignora resposta ilegível', () => {
    expect(parseImageVerdict('{"veredito":"aceita","motivo":"avião em Cuiabá"}')).toEqual({ fits: true, kind: 'ok', reason: 'avião em Cuiabá' });
    expect(parseImageVerdict('ok ```json\n{"veredito":"não_é_foto","motivo":"banner de evento"}\n```')).toMatchObject({ fits: false, kind: 'not_a_photo' });
    expect(parseImageVerdict('{"veredito":"sem_relacao","motivo":"x"}')).toMatchObject({ fits: false, kind: 'off_topic' });
    expect(parseImageVerdict('{"veredito":"arte_do_assunto","motivo":"x"}')).toMatchObject({ fits: false, kind: 'source_art' });
    expect(parseImageVerdict('não sei')).toBeNull();
    expect(parseImageVerdict('{"veredito":"talvez"}')).toBeNull();
  });
});
