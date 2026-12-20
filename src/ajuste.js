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
  el.addEventListener('focusin', e => {
    const t = e.target;
    if (!t.matches(seletor)) return;
    ativo = t;
    t.placeholder = t.value;
    t.value = '';
  });
  // Android pode emitir apenas a ação do IME, sem keydown com key=Enter.
  // Todos os caminhos convergem no focusout para não aplicar +/− duas vezes.
  function concluir(e) {
    if (e.target !== ativo) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.key === 'Escape') ativo.value = '';
    ativo.blur();
  }
  el.addEventListener('keydown', e => {
    if (e.isComposing) return;
    if (['Escape','Enter','Done'].includes(e.key) || e.code === 'NumpadEnter' || e.keyCode === 13) concluir(e);
  }, true);
  el.addEventListener('beforeinput', e => {
    if (e.inputType === 'insertLineBreak' || e.inputType === 'insertParagraph') concluir(e);
  }, true);
  el.addEventListener('keyup', e => {
    if (!e.isComposing && e.key === 'Enter') concluir(e);
  }, true);
  el.addEventListener('focusout', e => {
    const t = e.target;
    if (t !== ativo) return;
    ativo = null;
    const texto = t.value.trim(), calcular = ajuste(texto);
    t.value = t.placeholder;
    t.placeholder = '';
    if (calcular && t.isConnected) confirmar(t, calcular, texto);
  });
}
