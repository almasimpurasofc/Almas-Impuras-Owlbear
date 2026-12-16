/* Gera docs/BIBLIOTECA.md a partir do código (condições, ações, áreas, efeitos, elementos).
   Uso: npm run docs. Junta os módulos com o esbuild (vem com o Vite) e troca o SDK do Owlbear por um molde. */
import { build } from 'esbuild';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'ai-doc-')), saida = join(dir, 'b.mjs');
await build({
  stdin: { contents: `export { CONDICOES } from './src/condicoes.js'; export { ACOES } from './src/acoes.js'; export { FORMAS, MAGIAS, rotuloForma, metros } from './src/areas.js';
    export { TIPOS, BIBLIOTECA } from './src/efeitos.js'; export { AURA_EL } from './src/aura.js'; export { ELEMENTOS } from './src/comum.js';`, resolveDir: process.cwd() },
  bundle: true, format: 'esm', platform: 'node', outfile: saida, logLevel: 'error', define: { __MONTAGEM__: '"doc"' },
  plugins: [{ name: 'sdk', setup(b) { b.onResolve({ filter: /^@owlbear-rodeo\/sdk$/ }, () => ({ path: 'sdk', namespace: 'sdk' })); b.onLoad({ filter: /.*/, namespace: 'sdk' }, () => ({ contents: 'export const Command={MOVE:0,LINE:1,QUAD:2,CONIC:3,CUBIC:4,CLOSE:5};const B=()=>new Proxy({},{get:(t,k)=>k==="build"?()=>({}):()=>t});export const buildPath=B,buildText=B,buildImage=B,buildEffect=B,buildShape=B;export default {};', loader: 'js' })); } }]
});
const M = await import(saida);
const tab = (cab, linhas) => `| ${cab.join(' | ')} |\n|${cab.map(() => '---').join('|')}|\n` + linhas.map(l => `| ${l.map(c => String(c ?? '').replace(/\|/g, '/')).join(' | ')} |`).join('\n') + '\n';
const tipo = id => (M.TIPOS.find(t => t.id === id) || {}).n || id;
let md = `# Biblioteca de efeitos e símbolos\n\nGerado de \`src/\` por \`npm run docs\`: não edite à mão. Os nomes e regras são os do livro *Almas Impuras 2e*.\n\n`;
md += `## Condições (${M.CONDICOES.length})\nÍcones em \`public/cond/<id>.svg\` (e \`.png\`, que é o usado no Owlbear).\n\n` + tab(['Ícone', 'Id', 'Nome', 'Cor', 'Regra'], M.CONDICOES.map(c => [`![](../public/cond/${c.id}.svg)`, c.id, c.n, c.cor, c.d]));
md += `\n## Ações da ferramenta Alvos (${M.ACOES.length})\nÍcones em \`public/acao/<id>.svg\`. Contínuas viram vínculo na cena.\n\n` + tab(['Ícone', 'Id', 'Nome', 'Contínua', 'Visual'], M.ACOES.map(a => [`![](../public/acao/${a.id}.svg)`, a.id, a.n, a.continuo ? 'sim' : '', a.d]));
md += `\n## Formas de área (${M.FORMAS.length})\n` + tab(['Ícone', 'Id', 'Nome', 'Como pôr'], M.FORMAS.map(f => [`![](../public/acao/${f.id}.svg)`, f.id, f.n, f.d]));
md += `\n## Magias com área (${M.MAGIAS.length})\n` + tab(['Magia', 'Área', 'Elemento', 'Alcance'], M.MAGIAS.map(m => [m.n, M.rotuloForma(m.f, m.t, m), [m.el, m.el2].filter(Boolean).join(' + '), m.al ? M.metros(m.al) : '']));
md += `\n## Tipos de efeito visual (${M.TIPOS.length})\nShader \`EFX_SKSL\` em \`src/efeitos.js\` (uniforme \`k\`).\n\n` + tab(['k', 'Id', 'Nome', 'Visual'], M.TIPOS.map(t => [t.k, t.id, t.n, t.d]));
md += `\n## Efeitos de magias, habilidades e talentos (${M.BIBLIOTECA.length})\nContínuo = fica no token (até 3, com rodadas); senão toca uma vez para toda a mesa.\n\n` + tab(['Nome', 'Origem', 'Tipo', 'Elemento', 'Contínuo'], M.BIBLIOTECA.map(e => [e.n, e.c, tipo(e.k), e.el || 'mana do personagem', e.cont ? 'sim' : '']));
md += `\n## Elementos e Surto Elemental (${Object.keys(M.AURA_EL).length})\nShader \`AURA_SKSL\` em \`src/aura.js\` (uniforme \`el1\`/\`el2\` = índice).\n\n` + tab(['Índice', 'Elemento', 'Cor da barra/área', 'Cor da aura', 'Brilho'], Object.entries(M.AURA_EL).map(([n, [i, c, g]]) => [i, n, (M.ELEMENTOS.find(e => e[0] === n) || [])[1], c, g]));
writeFileSync('docs/BIBLIOTECA.md', md);
console.log('docs/BIBLIOTECA.md:', M.CONDICOES.length, 'condições,', M.BIBLIOTECA.length, 'efeitos,', M.MAGIAS.length, 'magias com área');
