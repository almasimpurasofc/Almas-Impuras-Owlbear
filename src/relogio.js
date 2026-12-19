/* depois(ms, fn): setTimeout com reserva num Worker (o primeiro que chegar vale). Devolve a função que cancela. */
let w = null, seq = 0;
const pedidos = new Map();
function worker() {
  if (w !== null) return w;
  try {
    w = new Worker(new URL('./relogio-worker.js', import.meta.url));
    w.onmessage = ({ data }) => pedidos.get(data)?.();
    w.onerror = () => { w = false; };
  } catch { w = false; }
  return w;
}
export function depois(ms, fn) {
  const id = ++seq;
  let feito = false;
  const cancela = () => { feito = true; pedidos.delete(id); clearTimeout(t); };
  const roda = () => { if (feito) return; cancela(); fn(); };
  pedidos.set(id, roda);
  const t = setTimeout(roda, ms);
  if (typeof Worker !== 'undefined') { const k = worker(); if (k) k.postMessage({ id, ms }); }
  return cancela;
}
