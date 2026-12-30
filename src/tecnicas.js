/* Artimanhas do Assassino, talentos usados na mesa e ações de combate (0.49.0, livro de 30/12: cap. 3, 6 e 8).
   Cada técnica tem uma animação própria em vfx-classes.js. Nada é rolado: `d` é o lembrete que aparece ao usar.
   nome: { c origem, k visual genérico (barra de efeitos), el elemento ('' = mana do personagem), alvo = escolhe a criatura no mapa,
           m alcance em metros, dir = o efeito fica no alvo, dur rodadas(contexto), v valores no próprio token, d texto(contexto) }
   contexto: { ass nível de Assassino, nv nível total, int mod. de Inteligência } */
export const furtivo = nv => nv < 1 ? 0 : 2 + (nv >= 3) + (nv >= 5) + (nv >= 7) + (nv >= 9);
export const passoPoderoso = nv => 1 + (nv >= 4) + (nv >= 7) + (nv >= 10);
const cd = x => 10 + x.int + Math.floor(x.ass / 2), rod = x => Math.max(1, x.int);
const A = (alvo, d, o = {}) => ({ c: 'Assassino', k: alvo ? 'impacto' : 'forca', el: 'Neutro', alvo, d, ...o });
const T = (alvo, d, o = {}) => ({ c: 'Talento', k: alvo ? 'impacto' : 'forca', el: 'Neutro', alvo, d, ...o });
const C = (alvo, d, o = {}) => ({ c: 'Combate', k: alvo ? 'impacto' : 'forca', el: 'Neutro', alvo, d, ...o });

export const ARTIMANHAS_T = {
  'Ataque Furtivo Arcano': A(1, x => `Ataque Furtivo (${furtivo(x.ass)}d6) com uma magia que exija jogada de ataque, até 9 m, uma vez por rodada. O dano é do tipo da magia e vale para um acerto só.`, { el: '', m: 9 }),
  'Ataque Sangrento': A(1, x => `Perde ${furtivo(x.ass)} PV no início de cada turno, por ${rod(x)} rodada(s). Acaba se recuperar PV ou com Ação Padrão e Medicina CD ${cd(x)}. Só criaturas vivas; um novo ataque reinicia a duração.`, { k: 'fraco', dir: 1, dur: rod, sangra: x => furtivo(x.ass) }),
  'Esconder Arma': A(0, x => `+${x.ass} em Ladinagem para esconder a arma. Sacar é uma Ação de Movimento, e o alvo conta como Surpreso para o primeiro ataque com ela no turno.`),
  'Finta Ardilosa': A(1, () => 'Ação Bônus: Blefar contra a Percepção passiva dele. Com sucesso, o próximo acerto corpo a corpo neste turno pode ser um Ataque Furtivo.', { m: 1.5 }),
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
  'Agarrar Aprimorado': T(1, () => '+3 para agarrar e para resistir a ser agarrado.', { m: 1.5 }),
  'Arremessador': T(1, () => 'Soma metade do modificador de Destreza ao dano da arma de Arremesso.'),
  'Ataque Lacerante': T(1, x => `Cada d6 sacrificado do Ataque Furtivo tira 1 PV no início dos turnos dele, por ${Math.floor(x.nv / 2) + 1} rodada(s). Acaba com Medicina CD 15. Elementais, constructos e plantas são imunes.`, { k: 'fraco', dir: 1, dur: x => Math.floor(x.nv / 2) + 1 }),
  'Ataque Poderoso': T(0, x => `−${passoPoderoso(x.nv)} no ataque e +${passoPoderoso(x.nv)} no dano (o dobro com duas mãos, metade na mão inábil), até o início do seu próximo turno.`, { dur: () => 1 }),
  'Arma Consagrada': T(0, () => 'Empunhando a Arma Abençoada: +1 em todas as salvaguardas.', { k: 'arma', el: 'Luz' }),
  'Canalização Divina': T(1, () => 'A habilidade divina que exigia toque alcança 9 m.', { k: 'cura', el: 'Luz', m: 9 }),
  'Combatente Bélico': T(0, () => 'Componentes somáticos sem mão livre, com armas e escudo em punho.', { el: '' }),
  'Conexão de Gaia': T(1, () => 'Magia Pessoal: pague +50% do custo e o Espírito da Natureza, a até 6 m, recebe a mesma magia.', { k: 'cura', el: 'Criação', m: 6 }),
  'Conjuração Persistente': T(0, () => 'Uma vez por rodada: a magia com duração de pelo menos 1 rodada dura 1 rodada a mais.', { el: '' }),
  'Conjuração Ressoante': T(0, () => 'No início do seu próximo turno, conjure de novo a magia Instantânea, sem gastar PM e uma categoria abaixo.', { el: '' }),
  'Conjuração Silenciosa': T(0, () => 'Sem componente verbal: escolha +25% no custo ao gastar os PM.', { el: '' }),
  [TALENTO_PRECISO]: T(1, () => 'Ignora meia cobertura e cobertura de três quartos, e não sofre penalidade além do alcance normal.'),
  'Disparo à Queima-Roupa': T(1, () => '+1 no ataque e no dano à distância contra alvos a até 9 m.', { m: 9 }),
  'Disparo Rápido': T(1, () => 'No Ataque Total à distância: um disparo a mais com o BBA mais alto; −2 em todos.'),
  'Duelismo': T(1, () => 'Uma arma só e a outra mão livre: crítico com 19 ou 20 natural.'),
  'Elemento Secundário Aprimorado': T(0, () => 'Magia do elemento secundário custa +25% (e não +50%).', { el: '' }),
  'Empunhadura Dupla': T(1, () => 'Duas armas: −2 a menos na mão primária e −6 a menos na inábil.'),
  'Égide': T(0, () => 'Com escudo: sucesso na salvaguarda de Ref. que reduziria à metade anula todo o dano.', { k: 'escudo' }),
  'Foco Expandido': T(0, () => 'Guarda uma magia no Foco Elemental, já paga, e solta com Ação Bônus. 1 vez por Descanso.', { k: 'arma', el: '' }),
  'Foco em Arma': T(1, () => '+1 no ataque com a arma escolhida (já somado na ficha do app).'),
  'Foco Primordial': T(0, () => '+2 na CD das salvaguardas das magias da sua mana primordial.', { el: '' }),
  'Golpe Desarmado Aprimorado': T(1, () => '1d4 de concussão, e você conta como armado.'),
  'Golpe Pesado': T(1, () => 'Acertou com arma de Duas Mãos: role os dados de dano duas vezes e fique com o resultado que quiser.'),
  'Impacto Elemental': T(1, () => 'Uma vez por turno: role de novo um dado de dano da magia do elemento escolhido e fique com o que quiser.', { el: '' }),
  'Iniciativa Aprimorada': T(0, () => '+3 na Iniciativa.'),
  'Investida Aprimorada': T(1, () => 'Investida com +2 no ataque e sem a penalidade na CA.'),
  'Lâmina Arcana': T(0, () => 'A arma ou o escudo é o seu Foco Elemental: conjure por ela enquanto a empunha.', { k: 'arma', el: '' }),
  'Mobilidade': T(0, () => '+2 na CA contra ataques de oportunidade do seu movimento.'),
  'Rapidez de Recarga': T(0, () => 'Ignora a propriedade Recarga.'),
  'Saque Rápido': T(0, () => 'Saque ou guarde até duas armas como Ação Livre, ou uma arma Oculta.'),
  'Vigoroso': T(0, () => '+3 PV, e +1 por Dado de Vida além do terceiro.', { k: 'escudo' })
};

export const COMBATE_T = {
  'Ataque Total': C(1, () => 'Todos os seus ataques desta rodada, do maior BBA para o menor. Usa a Ação Padrão e a de Movimento; de movimento, só o Passo de Ajuste.'),
  'Lutar na Defensiva': C(0, () => '−4 nos ataques e +2 na CA até o início do seu próximo turno.', { k: 'escudo', dur: () => 1, v: { ca: 2, ataque: -4 } }),
  'Lutar com Duas Armas': C(1, () => '−6 na mão primária e −10 na inábil; arma leve na inábil: −4 e −8; com Empunhadura Dupla: −4 e −4, ou −2 e −2.'),
  'Flanquear': C(1, () => '+2 no ataque corpo a corpo: um aliado ameaça o alvo do lado oposto.')
};
export const TECNICAS = { ...ARTIMANHAS_T, ...TALENTOS_T, ...COMBATE_T };
export const tecnica = n => Object.hasOwn(TECNICAS, n) ? TECNICAS[n] : null;
export const temDuracao = t => !!(t && t.dur);

/* níveis e Inteligência de uma ficha (f do token). `int` vem de quem chama, para não importar os modificadores aqui */
export function contexto(f, int = 0) {
  let nv = 0, ass = 0;
  for (const p of String(f?.app?.cls || '').split('/')) { const m = p.trim().match(/^(.*?)\s*(\d+)?$/); if (!m || !m[1]) continue; const n = +m[2] || 1; nv += n; if (/^assassino/i.test(m[1])) ass += n; }
  return { nv: nv || 1, ass, int };
}
export const lembrete = (n, x) => { const t = tecnica(n); return t ? n.replace(/ \(talento\)$/, '') + ' · ' + t.d(x) : ''; };

/* o que a técnica faz no alvo: Pontos de Pressão tira 2 de FOR ou DES (até 4), as outras só aparecem na ficha dele */
export function noAlvo(e) {
  if (e.n === 'Pontos de Pressão') return { [e.atr === 'des' ? 'des' : 'for']: -2 * Math.min(2, Math.max(1, e.vezes || 1)) };
  return {};
}
/* o sangramento que para quando o alvo recupera PV: Ataque Sangrento com qualquer cura, Ataque Lacerante só com todos os PV */
export function estancado(f, antes, agora) {
  if (!(agora > antes)) return [];
  return (f.temporarios || []).filter(e => e.sangra && (e.n === 'Ataque Sangrento' || agora >= f.pvm));
}
export const chaveAlvo = e => e.n + (e.n === 'Pontos de Pressão' ? ':' + (e.atr === 'des' ? 'des' : 'for') : '');
/* lista nova de efeitos ao aplicar `novo`: no mesmo alvo reinicia (e soma os Pontos de Pressão); em outro alvo, os dois valem */
export function comTecnica(lista, novo) {
  const igual = x => x.n === novo.n && chaveAlvo(x) === chaveAlvo(novo) && (x.alvos || [])[0] === (novo.alvos || [])[0], antes = (lista || []).find(igual);
  const e = novo.n === 'Pontos de Pressão' && antes ? { ...novo, vezes: Math.min(2, (antes.vezes || 1) + 1) } : novo;
  return [...(lista || []).filter(x => !igual(x)), e];
}
