/* Bônus e CD dos testes da mesa, só para mostrar: nada é rolado aqui (pedido do dono, 0.34.2). */
export const sinal = n => (n < 0 ? '−' : '+') + Math.abs(Math.round(n || 0));

/* concentração: CD 10 ou metade do dano, o que for maior (regra clássica; o livro só cita o teste) */
export const cdConc = dano => Math.max(10, Math.floor(dano / 2));
/* bônus do teste: Fortitude + Estabilidade Arcana (ficha do app) ou o bônus digitado no token */
import { totais } from './modificadores.js';
export const bonusConc = f => (f.app && f.app.tot ? totais(f).sv.fo + (Number(f.app.tot.conc) || 0) : Math.round(Number(f.concB) || 0));
export const SV_NOMES = [['fo', 'Fort'], ['re', 'Ref'], ['vo', 'Von']];
