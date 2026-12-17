/* 0.7.7 — Rolagens pela ficha do app (f.app.tot, gravado pelo APP 0.9.4: salvaguardas, modificadores, armas)
   e os testes da mesa (concentração). Dados sorteados com crypto. Só leitura das regras do livro:
   ataque = d20 + bônus da arma; dano = a expressão da arma ("1d8+3"); salvaguarda = d20 + total. */
export const d = n => 1 + (crypto.getRandomValues(new Uint32Array(1))[0] % n);

/* "2d6+1d4+3" → {total, txt: "2d6 (3+5) + 1d4 (2) + 3"} */
export function rolaExp(exp) {
  const s = String(exp || '').replace(/\s+/g, '').replace(/−/g, '-');
  let total = 0, partes = [], ok = false;
  for (const m of s.matchAll(/([+-]?)(\d*)d(\d+)|([+-]?)(\d+)/gi)) {
    if (m[3]) {
      const sin = m[1] === '-' ? -1 : 1, q = Math.min(50, +(m[2] || 1)), f = +m[3]; if (!(f > 0)) continue;
      const v = Array.from({ length: q }, () => d(f)), som = v.reduce((a, b) => a + b, 0);
      total += sin * som; partes.push(`${sin < 0 ? '−' : partes.length ? '+' : ''}${q}d${f} (${v.join('+')})`); ok = true;
    } else if (m[5]) { const sin = m[4] === '-' ? -1 : 1; total += sin * +m[5]; partes.push(`${sin < 0 ? '−' : partes.length ? '+' : ''}${m[5]}`); ok = true; }
  }
  return ok ? { total, txt: partes.join(' ') } : null;
}

/* d20 + bônus */
export function teste(bonus) {
  const r = d(20), b = Math.round(Number(bonus) || 0);
  return { r, total: r + b, txt: `d20 (${r}) ${b < 0 ? '−' : '+'} ${Math.abs(b)}`, nat: r === 20 ? 20 : r === 1 ? 1 : 0 };
}
export const sinal = n => (n < 0 ? '−' : '+') + Math.abs(Math.round(n || 0));

/* concentração: CD 10 ou metade do dano, o que for maior (regra clássica; o livro só cita o teste) */
export const cdConc = dano => Math.max(10, Math.floor(dano / 2));
/* bônus do teste: Fortitude + Estabilidade Arcana (ficha do app) ou o bônus digitado no token */
import { totais } from './modificadores.js';
export const bonusConc = f => (f.app && f.app.tot ? totais(f).sv.fo + (Number(f.app.tot.conc) || 0) : Math.round(Number(f.concB) || 0));
export const SV_NOMES = [['fo', 'Fort'], ['re', 'Ref'], ['vo', 'Von']];
