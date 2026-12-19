// Relógio de reserva da régua (0.25.2): o iframe de fundo pode atrasar os timers no celular.
// O worker só devolve o número do pedido depois do prazo; não toca na cena.
self.onmessage=({data})=>setTimeout(()=>self.postMessage(data.id),data.ms);
