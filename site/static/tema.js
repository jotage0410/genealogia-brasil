/* Antes de pintar: tema e menu recolhido. A chave do tema é a mesma da página da árvore. */
(() => {
  let t, m;
  try { t = localStorage.getItem('nossa-familia:tema'); m = localStorage.getItem('genealogia:menu'); } catch { /* sem memória: vale o padrão */ }
  const d = document.documentElement.dataset;
  d.tema = t === 'claro' || t === 'escuro' ? t : matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
  if (m === 'recolhido') d.menu = m;
})();
