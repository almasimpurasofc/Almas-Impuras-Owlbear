/* Bônus e CD dos testes da mesa, só para mostrar: nada é rolado aqui (pedido do dono, 0.34.2). */
export const sinal = n => (n < 0 ? '−' : '+') + Math.abs(Math.round(n || 0));

/* Teste de Concentração do livro 0.2 (cap. 7, Tabela 7–2): ao sofrer dano, CD 10 + dano + CM da magia. A CM não está no token: aparece ao lado, para somar */
export const cdConc = dano => 10 + Math.max(0, Math.floor(dano));
export const conjurador = f => String(f?.app?.cls || '').split('/').reduce((s, p) => { const m = p.trim().match(/^(Elementar|Discípulo de Gaia|Paladino)\s*(\d+)?$/i); return s + (m ? +m[2] || 1 : 0); }, 0);
/* bônus para manter: nível de conjurador + atributo de conjuração + outros + Estabilidade Arcana (ficha do app), ou o bônus digitado no token */
import { totais } from './modificadores.js';
export const bonusConc = f => (f.app && f.app.tot ? conjurador(f) + (totais(f).md[f.app.dados?.conj] || 0) + (Number(f.app.dados?.cc) || 0) + (Number(f.app.tot.conc) || 0) : Math.round(Number(f.concB) || 0));
export const SV_NOMES = [['fo', 'Fort'], ['re', 'Ref'], ['vo', 'Von']];
