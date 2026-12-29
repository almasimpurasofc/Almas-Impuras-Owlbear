import { defineConfig } from 'vite';
import { resolve } from 'path';

const dir = resolve(import.meta.dirname);

/* Três páginas: o popover do botão da extensão (index), o painel do menu de contexto (painel)
   e a página de fundo, que desenha as barras (fundo). No modo "teste" o SDK é trocado por uma
   imitação (teste/obr-falso.js) e entra a mesa de teste (teste/mesa.html). */
export default defineConfig(({ mode }) => ({
  base: './',
  /* marca de cada montagem: vai no endereço das páginas do menu e da janela, para o navegador
     não usar uma cópia velha guardada (o GitHub Pages deixa guardar por 10 min) */
  define: { __MONTAGEM__: JSON.stringify(Date.now().toString(36)) },
  resolve: {
    alias: mode === 'teste' ? { '@owlbear-rodeo/sdk': resolve(dir, 'teste/obr-falso.js') } : {}
  },
  build: {
    target: 'es2020',
    rollupOptions: {
      input: {
        index: resolve(dir, 'index.html'),
        conjurar: resolve(dir, 'conjurar.html'),
        painel: resolve(dir, 'painel.html'),
        fundo: resolve(dir, 'fundo.html'),
        iniciativa: resolve(dir, 'iniciativa.html'),
        turno: resolve(dir, 'turno.html'),
        app: resolve(dir, 'app.html'),
        itens: resolve(dir, 'itens.html'),
        'iniciativa-fundo': resolve(dir, 'iniciativa-fundo.html'),
        auras: resolve(dir, 'auras.html'),
        'auras-fundo': resolve(dir, 'auras-fundo.html'),
        ficha: resolve(dir, 'ficha.html'),
        ...(mode === 'teste' ? { mesa: resolve(dir, 'teste/mesa.html') } : {})
      }
    }
  }
}));
