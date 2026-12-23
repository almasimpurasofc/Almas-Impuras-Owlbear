/* Visuais só dos efeitos criados (0.34.0), além dos nove TIPOS de efeitos.js. Folha sem imports: efeitos.js, criados.js
   e vfx-criados.js usam esta lista; o APP repete os mesmos ids em `src/efeitos.js` (não mudar um id sem mudar lá).
   `cont`: nome da animação enquanto dura (sem ele, só existe ao usar). */
export const TIPOS_CR = [
  { id: 'projetil', n: 'Projétil', d: 'Uma esfera voa até o alvo e estoura.' },
  { id: 'raio', n: 'Raio / feixe', d: 'Um feixe reto liga você ao alvo.', cont: 'Feixes em volta' },
  { id: 'relampago', n: 'Relâmpago', d: 'Uma descarga em ziguezague.', cont: 'Descargas elétricas' },
  { id: 'explosao', n: 'Explosão', d: 'Bola que cresce e se desfaz.' },
  { id: 'chamas', n: 'Chamas', d: 'Labaredas que sobem.', cont: 'Labaredas' },
  { id: 'cristal', n: 'Cristais', d: 'Cristal que cresce e prende.', cont: 'Cristais' },
  { id: 'nevoa', n: 'Névoa', d: 'Nuvem que se espalha.', cont: 'Névoa' },
  { id: 'chuva', n: 'Chuva', d: 'Gotas que caem do alto.', cont: 'Chuva' },
  { id: 'coluna', n: 'Coluna de luz', d: 'Um pilar desce do alto.', cont: 'Coluna de luz' },
  { id: 'espinhos', n: 'Espinhos', d: 'Pontas que brotam em volta.', cont: 'Espinhos' },
  { id: 'correntes', n: 'Correntes', d: 'Correntes que prendem.', cont: 'Correntes' },
  { id: 'garras', n: 'Garras', d: 'Três rasgos na diagonal.' },
  { id: 'laminas', n: 'Lâminas', d: 'Adagas girando em volta.', cont: 'Lâminas girando' },
  { id: 'orbes', n: 'Orbes', d: 'Esferas em órbita.', cont: 'Orbes em órbita' },
  { id: 'mente', n: 'Mente / ilusão', d: 'Um olho e ondas hipnóticas.', cont: 'Ondas hipnóticas' },
  { id: 'petalas', n: 'Folhas e pétalas', d: 'Pétalas no vento.', cont: 'Pétalas no vento' }
].map(t => ({ ...t, k: 0, sk: 'cr-' + t.id }));
