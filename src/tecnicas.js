/* Artimanhas do Assassino, talentos usados na mesa e ações de combate (0.49.0, livro de 30/12: cap. 3, 6 e 8; 0.50.0, livro 0.2).
   Cada técnica tem uma animação própria em vfx-classes.js. Nada é rolado: `d` é o lembrete que aparece ao usar.
   nome: { c origem, k visual genérico (barra de efeitos), el elemento ('' = mana do personagem), alvo = escolhe a criatura no mapa,
           m alcance em metros, dir = o efeito fica no alvo, dur rodadas(contexto), v valores no próprio token (objeto ou função do contexto), d texto(contexto) }
   contexto: { ass nível de Assassino, nv nível total, int mod. de Inteligência, bba corpo a corpo } */
export const furtivo = nv => nv < 1 ? 0 : 2 + (nv >= 3) + (nv >= 5) + (nv >= 7) + (nv >= 9);
export const vitais = bba => 2 + (bba >= 8) + (bba >= 10);   // Golpe Vital: por quanto multiplica os dados da arma
export const passoPoderoso = bba => 1 + Math.floor(Math.max(0, bba) / 4);   // −1 no ataque e +2 no dano, e de novo a cada 4 de BBA
const cd = x => 10 + x.int + Math.floor(x.ass / 2), rod = x => Math.max(1, x.int);
const A = (alvo, d, o = {}) => ({ c: 'Assassino', k: alvo ? 'impacto' : 'forca', el: 'Neutro', alvo, d, ...o });
const T = (alvo, d, o = {}) => ({ c: 'Talento', k: alvo ? 'impacto' : 'forca', el: 'Neutro', alvo, d, ...o });
const C = (alvo, d, o = {}) => ({ c: 'Combate', k: alvo ? 'impacto' : 'forca', el: 'Neutro', alvo, d, ...o });

export const ARTIMANHAS_T = {
  'Ataque Furtivo Arcano': A(1, x => `Ataque Furtivo (${furtivo(x.ass)}d6) com uma magia que exija jogada de ataque, até 9 m. O dano é do tipo da magia e vale para um acerto só.`, { el: '', m: 9 }),
  'Ataque Sangrento': A(1, x => `Perde ${furtivo(x.ass)} PV no início de cada turno, por ${rod(x)} rodada(s). Acaba se recuperar PV ou com Ação Padrão e Medicina CD ${cd(x)}. Só criaturas vivas; um novo ataque reinicia a duração.`, { k: 'fraco', dir: 1, dur: rod, sangra: x => furtivo(x.ass) }),
  'Esconder Arma': A(0, x => `+${x.ass} em Ladinagem para esconder a arma. Sacar é uma Ação de Movimento, ou Ação Bônus com uma arma Oculta, e o alvo conta como Surpreso para o primeiro ataque com ela no turno.`),
  'Finta Ardilosa': A(1, () => 'Ação Bônus: Blefar com a CD e os limites da ação Fintar. Com sucesso, o próximo ataque corpo a corpo neste turno pode ser um Ataque Furtivo. Com Fintar Aprimorado, conta também como a ação Fintar.', { m: 1.5 }),
  'Gatuno dos Telhados': A(0, () => 'Escalada de 6 m em superfícies que não sejam perfeitamente lisas, e −5 na CD dos testes para saltar.'),
  'Golpe de Abertura': A(1, x => `Primeira rodada: todos contam como Surpresos, e o seu primeiro Ataque Furtivo causa +${Math.floor(x.ass / 2)} de dano.`),
  'Passo Silencioso': A(0, () => 'Usar o deslocamento total não penaliza os testes de Furtividade.'),
  'Pontos de Pressão': A(1, x => `Salvaguarda de Fort. CD ${cd(x)}. Confirme só se ele falhar: −2 no atributo escolhido (até −4 em cada), por ${rod(x)} rodada(s). Acaba com Ação Padrão e Medicina CD ${cd(x)}.`, { k: 'fraco', dir: 1, dur: rod }),
  'Reações Lentas': A(1, x => `Salvaguarda de Fort. CD ${cd(x)}. Confirme só se ele falhar: sem Reações até o início do seu próximo turno.`, { k: 'fraco', dir: 1, dur: () => 1 }),
  'Olhos da Noite': A(0, () => 'Visão no escuro de 18 m, ou +9 m se você já a tiver.')
};
export const ARTIMANHAS = Object.keys(ARTIMANHAS_T);

export const TALENTO_PRECISO = 'Disparo Preciso (talento)';   // o Foco de Caça do Caçador tem o mesmo nome
export const TALENTOS_T = {
  'Agarrar Aprimorado': T(1, () => '+2 para agarrar, para resistir e para escapar de um agarrão. Agarrar não provoca o Ataque de Oportunidade do alvo.', { m: 1.5 }),
  'Agarrar Maior': T(1, () => 'Sem o −2 nos ataques enquanto mantém o agarrão. Uma vez por turno, Ação Bônus: dano do ataque desarmado na criatura agarrada.', { m: 1.5 }),
  'Arremessador': T(1, () => 'Soma metade do modificador de Destreza ao dano da arma de Arremesso.'),
  'Ataque Poderoso': T(0, x => { const p = passoPoderoso(x.bba); return `−${p} nos ataques corpo a corpo e manobras, e +${2 * p} no dano corpo a corpo (+${3 * p} com duas mãos, +${p} na mão inábil), até o início do seu próximo turno.`; }, { dur: () => 1 }),
  'Arma Consagrada': T(0, () => 'Empunhando a Arma Abençoada: +1 em todas as salvaguardas.', { k: 'arma', el: 'Luz' }),
  'Canalização Divina': T(1, () => 'A habilidade divina que exigia toque alcança 9 m.', { k: 'cura', el: 'Luz', m: 9 }),
  'Combatente Bélico': T(0, () => 'Componentes somáticos sem mão livre, com armas e escudo em punho.', { el: '' }),
  'Conexão de Gaia': T(1, () => 'Magia Pessoal: pague +50% do custo e o Espírito da Natureza, a até 6 m, recebe a mesma magia.', { k: 'cura', el: 'Criação', m: 6 }),
  'Conjuração Persistente': T(0, () => 'Uma vez por rodada: a magia com duração de pelo menos 1 rodada dura 1 rodada a mais.', { el: '' }),
  'Conjuração Ressoante': T(0, () => '+50% no custo de uma magia Instantânea de Ação Padrão ou Bônus. No início do seu próximo turno, conjure-a de novo sem gastar PM, uma categoria abaixo.', { el: '' }),
  'Conjuração Silenciosa': T(0, () => 'Sem componente verbal, por +25% do custo.', { el: '' }),
  [TALENTO_PRECISO]: T(1, () => 'Ignora meia cobertura e cobertura de três quartos, e não sofre penalidade além do alcance normal.'),
  'Disparo à Queima-Roupa': T(1, () => '+1 no ataque e no dano à distância contra alvos a até 9 m.', { m: 9 }),
  'Disparo Rápido': T(1, () => 'No Ataque Total à distância: um disparo a mais com o BBA mais alto; −2 em todos.'),
  'Disparos Múltiplos': T(1, () => 'No Ataque Total com arco, o primeiro ataque dispara duas flechas: se acertar, as duas causam dano. Ataque Furtivo e crítico valem para uma só.'),
  'Disparo em Movimento': T(1, () => 'Ação Padrão e de Movimento: ande até o seu deslocamento e dispare em qualquer ponto do caminho, sem provocar Ataques de Oportunidade.'),
  'Duelismo': T(1, () => 'Uma arma só e a outra mão livre: crítico com 19 ou 20 natural.'),
  'Elemento Secundário Aprimorado': T(0, () => 'Magia do elemento secundário custa +25% (e não +50%).', { el: '' }),
  'Empunhadura Dupla': T(1, () => 'Duas armas: −2 a menos na mão primária e −6 a menos na inábil.'),
  'Égide': T(0, () => 'Com escudo: sucesso na salvaguarda de Ref. que reduziria à metade anula todo o dano.', { k: 'escudo' }),
  'Foco Expandido': T(0, () => 'Guarda uma magia no Foco Elemental, já paga, e solta com Ação Bônus. 1 vez por Descanso.', { k: 'arma', el: '' }),
  'Foco em Arma': T(1, () => '+1 no ataque com a arma escolhida, ou +2 com Foco em Arma Maior (já somado na ficha do app).'),
  'Foco Primordial': T(0, () => '+2 na CD das salvaguardas das magias da sua mana primordial.', { el: '' }),
  'Golpe Desarmado Aprimorado': T(1, () => '1d4 de concussão + Força, e você conta como armado: ameaça espaços e faz Ataques de Oportunidade.'),
  'Golpe Vital': T(1, x => `Ação Padrão: um único ataque com o BBA mais alto. Se acertar, role os dados da arma ${vitais(x.bba)} vezes. Não soma com Especialização Marcial no turno.`),
  'Impacto Elemental': T(1, () => 'Uma vez por turno: role de novo um dado de dano da magia do elemento escolhido e fique com o que quiser.', { el: '' }),
  'Iniciativa Aprimorada': T(0, () => '+3 na Iniciativa.'),
  'Investida Aprimorada': T(1, () => 'Investida com +3 no ataque e sem a penalidade na CA.'),
  'Lâmina Arcana': T(0, () => 'A arma ou o escudo é o seu Foco Elemental: conjure por ela enquanto a empunha.', { k: 'arma', el: '' }),
  'Esquiva': T(0, () => '+1 na CA (já somado na ficha do app) e +4 contra os Ataques de Oportunidade do seu movimento. Não vale enquanto Caído.'),
  'Rapidez de Recarga': T(0, () => 'Ignora a propriedade Recarga.'),
  'Saque Rápido': T(0, () => 'Saque ou guarde até duas armas como Ação Livre, ou uma arma Oculta (sem o talento, Ação de Movimento).'),
  'Vigoroso': T(0, () => '+3 PV, e +1 por Dado de Vida além do terceiro.', { k: 'escudo' }),
  /* livro 0.2 (0.50.0): talentos que se usam na mesa */
  'Ataque de Passagem': T(1, () => 'Montado, na Investida: ataque e siga em linha reta, até o dobro do deslocamento da montaria no total. Sem Ataque de Oportunidade desse alvo.'),
  'Ataque em Movimento': T(1, () => 'Ação Padrão e de Movimento: ande ao menos 3 m, ataque corpo a corpo em qualquer ponto do caminho e continue. Sem Ataque de Oportunidade desse alvo.'),
  'Ataque Giratório': T(0, () => 'No Ataque Total, troque todos os ataques por um contra cada inimigo ao seu alcance, com o BBA mais alto.'),
  'Combate Montado': T(0, () => 'Reação, 1 vez por rodada: a montaria foi acertada. Teste de Cavalgar maior que o ataque anula o acerto.', { k: 'escudo' }),
  'Conjuração Ampliada': T(0, () => 'O alcance da magia dobra, por +25% do custo. Não vale para Pessoal nem Toque.', { el: '' }),
  'Conjuração Dilatada': T(0, () => 'As medidas da área da magia dobram, por +75% do custo.', { el: '' }),
  'Conjuração Maximizada': T(0, () => 'Todos os dados da magia valem o máximo, sem rolar, por +75% do custo.', { el: '' }),
  'Conjuração Potencializada': T(0, () => 'O resultado dos dados da magia aumenta em 50%, por +50% do custo. Bônus fixos não aumentam.', { el: '' }),
  'Conjuração sem Gestos': T(0, () => 'Sem componente somático, por +25% do custo.', { el: '' }),
  'Crítico Elemental': T(1, () => 'Magias do elemento escolhido: crítico com 19 ou 20 natural. Quem tira 1 natural na salvaguarda sofre o dobro dos dados de dano.', { el: '' }),
  'Desviar Objetos': T(0, () => 'Reação, com uma mão livre: nenhum dano de um ataque à distância com arma. Você pode apanhar a arma; a de Arremesso pode voltar na mesma Reação.', { k: 'escudo' }),
  'Dilacerar com Duas Armas': T(1, () => 'Uma vez por rodada, acertou a mesma criatura com as duas mãos: +1d10 + 1,5 × Força de dano.'),
  'Especialização em Combate': T(0, x => { const p = passoPoderoso(x.bba); return `−${p} nos ataques corpo a corpo e manobras, e +${p} na CA até o início do seu próximo turno.`; }, { k: 'escudo', dur: () => 1, v: x => ({ bc: -passoPoderoso(x.bba), ca: passoPoderoso(x.bba) }) }),
  'Estocada': T(1, () => '+1,5 m no alcance corpo a corpo até o fim do turno, e −2 na CA até o início do seu próximo turno.', { dur: () => 1, v: { ca: -2 } }),
  'Golpe Penetrante': T(1, () => 'Com a arma escolhida, ignora 4 de RD/Físico e 4 de RD/Mágico.'),
  'Grande Fortitude Aprimorada': T(0, () => 'Role de novo uma salvaguarda de Fort. Decida antes de saber se passou e use o segundo resultado. 1 vez por Descanso.', { k: 'escudo' }),
  'Investida Implacável': T(1, () => 'Montado, na Investida corpo a corpo: dobre os dados de dano, ou triplique com arma de Montaria.'),
  'Localizar Alvo': T(1, () => 'Ação Padrão: um ataque à distância contra CA 10 + Destreza + outros bônus do alvo, sem armadura, armadura natural nem escudo. Você não se move neste turno.'),
  'Marcação Cerrada': T(1, () => 'Reação a um Passo de Ajuste de quem está adjacente: dê um também e fique ao lado dele. No próximo turno, sem Passo de Ajuste e −1,5 m de deslocamento.', { m: 3 }),
  'Reflexos em Combate': T(1, () => 'Ataques de Oportunidade não gastam a Reação: metade do modificador de Destreza por rodada, um por abertura.'),
  'Reflexos Rápidos Aprimorados': T(0, () => 'Role de novo uma salvaguarda de Ref. Decida antes de saber se passou e use o segundo resultado. 1 vez por Descanso.', { k: 'escudo' }),
  'Revidar': T(1, () => 'Reação: ataque corpo a corpo contra a criatura dentro do seu alcance que atacou você corpo a corpo.'),
  'Trespassar': T(1, () => 'Ação Padrão: um ataque corpo a corpo. Se acertar, mais um, com o mesmo bônus, contra quem estiver adjacente ao primeiro. −2 na CA até o início do seu próximo turno.', { dur: () => 1, v: { ca: -2 } }),
  'Trespassar Maior': T(1, () => 'Como Trespassar, mas continue enquanto acertar, sempre contra outra criatura adjacente à última. −2 na CA até o início do seu próximo turno.', { dur: () => 1, v: { ca: -2 } }),
  'Vontade de Ferro Aprimorada': T(0, () => 'Role de novo uma salvaguarda de Von. Decida antes de saber se passou e use o segundo resultado. 1 vez por Descanso.', { k: 'escudo' })
};

export const COMBATE_T = {
  'Ataque Total': C(1, () => 'Todos os seus ataques desta rodada, do maior BBA para o menor. Usa a Ação Padrão e a de Movimento; de movimento, só o Passo de Ajuste.'),
  'Lutar na Defensiva': C(0, () => '−4 nos ataques e +2 na CA até o início do seu próximo turno.', { k: 'escudo', dur: () => 1, v: { ca: 2, ataque: -4 } }),
  'Lutar com Duas Armas': C(1, () => '−6 na mão primária e −10 na inábil; arma leve na inábil: −4 e −8; com Empunhadura Dupla: −4 e −4, ou −2 e −2.'),
  'Flanquear': C(1, () => '+2 no ataque corpo a corpo: um aliado ameaça o alvo do lado oposto.'),
  /* livro 0.2, capítulo 8 */
  'Investida': C(1, () => 'Ação Padrão e de Movimento: até o dobro do deslocamento, em linha reta e ao menos 3 m, e um ataque com +2. −2 na CA até o início do seu próximo turno. O ataque pode ser Derrubar, Desarmar ou Empurrar.', { dur: () => 1, v: { ca: -2 } }),
  'Defesa Total': C(0, () => 'Ação Padrão: +4 na CA e sem Ataques de Oportunidade até o início do seu próximo turno. Não soma com lutar na defensiva.', { k: 'escudo', dur: () => 1, v: { ca: 4 } }),
  'Fintar': C(1, () => 'Ação Padrão: Blefar CD 10 + BBA + Sabedoria do alvo (ou 10 + Sentir Motivação dele, se maior). Com sucesso, −4 na CA dele contra o seu próximo ataque corpo a corpo, até o fim do seu próximo turno.', { m: 1.5 }),
  'Agarrar': C(1, () => 'Ação Padrão. Teste de Manobra contra a Defesa de Manobra; −4 sem as duas mãos livres. Ele fica com deslocamento 0 e −2 no ataque; você também sofre −2. Manter: Ação Padrão com +5, e escolha mover ou causar dano.'),
  'Derrubar': C(1, () => 'No lugar de um ataque. Teste de Manobra contra a Defesa de Manobra: o alvo fica Caído. +2 com arma de Derrubar.'),
  'Desarmar': C(1, () => 'Ação Padrão ou o ataque da Investida. −4 desarmado e −4 se ele segura com duas mãos; +2 com arma de Desarmar. O item cai ao lado do alvo.'),
  'Empurrar': C(1, () => 'Ação Padrão ou o ataque da Investida: 1,5 m em linha reta, e mais 1,5 m a cada 5 acima da Defesa de Manobra. +2 com arma de Empurrar.'),
  'Ultrapassar': C(1, () => 'Ação Padrão e de Movimento, ou na Investida: passe pelo espaço dele, com Força ou Destreza. Por 5 ou mais acima da Defesa de Manobra, ele fica Caído.')
};
export const TECNICAS = { ...ARTIMANHAS_T, ...TALENTOS_T, ...COMBATE_T };
export const tecnica = n => Object.hasOwn(TECNICAS, n) ? TECNICAS[n] : null;
export const temDuracao = t => !!(t && t.dur);

/* níveis e Inteligência de uma ficha (f do token). `int` vem de quem chama, para não importar os modificadores aqui */
export function contexto(f, int = 0) {
  let nv = 0, ass = 0;
  for (const p of String(f?.app?.cls || '').split('/')) { const m = p.trim().match(/^(.*?)\s*(\d+)?$/); if (!m || !m[1]) continue; const n = +m[2] || 1; nv += n; if (/^assassino/i.test(m[1])) ass += n; }
  const d = f?.app?.dados;
  return { nv: nv || 1, ass, int, bba: Number(d?.ataque?.[0]?.[0] ?? d?.bba) || 0 };
}
export const lembrete = (n, x) => { const t = tecnica(n); return t ? n.replace(/ \(talento\)$/, '') + ' · ' + t.d(x) : ''; };

/* o que a técnica faz no alvo: Pontos de Pressão tira 2 de FOR ou DES (até 4), as outras só aparecem na ficha dele */
export function noAlvo(e) {
  if (e.n === 'Pontos de Pressão') return { [e.atr === 'des' ? 'des' : 'for']: -2 * Math.min(2, Math.max(1, e.vezes || 1)) };
  return {};
}
/* o Ataque Sangrento para quando o alvo recupera qualquer PV */
export function estancado(f, antes, agora) {
  if (!(agora > antes)) return [];
  return (f.temporarios || []).filter(e => e.sangra);
}
export const chaveAlvo = e => e.n + (e.n === 'Pontos de Pressão' ? ':' + (e.atr === 'des' ? 'des' : 'for') : '');
/* lista nova de efeitos ao aplicar `novo`: no mesmo alvo reinicia (e soma os Pontos de Pressão); em outro alvo, os dois valem */
export function comTecnica(lista, novo) {
  const igual = x => x.n === novo.n && chaveAlvo(x) === chaveAlvo(novo) && (x.alvos || [])[0] === (novo.alvos || [])[0], antes = (lista || []).find(igual);
  const e = novo.n === 'Pontos de Pressão' && antes ? { ...novo, vezes: Math.min(2, (antes.vezes || 1) + 1) } : novo;
  return [...(lista || []).filter(x => !igual(x)), e];
}
