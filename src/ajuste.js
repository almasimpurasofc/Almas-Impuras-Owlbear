// Um número define o valor. Com sinal, aplica a diferença ao saldo da cena
// no instante da gravação (que pode ter mudado enquanto a pessoa digitava).
export function ajuste(texto) {
  const s = texto.trim().replace(/^−/, '-');
  if (!/^[+-]?\d+$/.test(s) || !Number.isSafeInteger(Number(s))) return null;
  const relativo = /^[+-]/.test(s);
  return atual => (relativo ? Number(atual || 0) : 0) + Number(s);
}

export function editarBarras(el, confirmar) {
  const seletor = 'input.ajustavel:not(:disabled)';
  let ativo;
  const atalhos = document.createElement('div');
  atalhos.className = 'sinais';
  atalhos.innerHTML = '<button aria-label="Subtrair" data-sinal="-">−</button><button aria-label="Somar" data-sinal="+">+</button><button aria-label="Confirmar">✓</button>';
  // Não transferir o foco para o botão antes de inserir o sinal.
  atalhos.addEventListener('pointerdown', e => e.preventDefault());
  atalhos.addEventListener('mousedown', e => e.preventDefault());
  atalhos.addEventListener('click', e => {
    e.stopPropagation();
    if (!ativo || !e.target.matches('button')) return;
    const sinal = e.target.dataset.sinal;
    if (!sinal) return ativo.blur();
    ativo.value = sinal + ativo.value.replace(/^[+−-]/, '');
    ativo.setSelectionRange(ativo.value.length, ativo.value.length);
  });
  el.addEventListener('focusin', e => {
    const t = e.target;
    if (!t.matches(seletor)) return;
    ativo = t;
    t.placeholder = t.value;
    t.value = '';
    if (matchMedia('(pointer: coarse)').matches) {
      const bloco = t.closest('.bls,.lista,.usos') || el;
      bloco.append(atalhos);
      const rect = t.getBoundingClientRect();
      const pai = atalhos.offsetParent.getBoundingClientRect();
      const acima = rect.bottom + 54 > innerHeight && rect.top > 54;
      atalhos.style.top = (acima ? rect.top - 51 : rect.bottom + 5) - pai.top + 'px';
    }
  });
  el.addEventListener('keydown', e => {
    if (e.target !== ativo || e.isComposing || !['Escape','Enter'].includes(e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.key === 'Escape') ativo.value = '';
    ativo.blur();
  });
  el.addEventListener('focusout', e => {
    const t = e.target;
    if (t !== ativo) return;
    ativo = null;
    atalhos.remove();
    const texto = t.value.trim(), calcular = ajuste(texto);
    t.value = t.placeholder;
    t.placeholder = '';
    if (calcular && t.isConnected) confirmar(t, calcular, texto);
  });
}
