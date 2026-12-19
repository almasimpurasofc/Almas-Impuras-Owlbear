// Relógio de reserva para o iframe de fundo. Só um aviso em trânsito,
// mesmo se a mesa ficar ocupada. O worker não toca na cena nem no SDK.
self.onmessage=({data})=>setTimeout(()=>self.postMessage(null),data);
