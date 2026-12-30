/* O que o HTML não faz sozinho: menu, listas que crescem, foto reduzida antes de subir. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const guarda = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sem memória */ } };
const raiz = document.documentElement;

/* ---------- menu ---------- */
const menu = $('#menu'), botaoGaveta = $('.barra [data-gaveta]');
function gaveta(abre) {
  menu.classList.toggle('aberto', abre); $('.veu').hidden = !abre; botaoGaveta.setAttribute('aria-expanded', abre);
  if (abre) $('a', menu).focus(); else botaoGaveta.focus();
}
document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('[data-gaveta]')) gaveta(!menu.classList.contains('aberto'));
  if (t.closest('[data-recolhe]')) {
    if (menu.classList.contains('aberto')) gaveta(false);
    else if (raiz.dataset.menu) { delete raiz.dataset.menu; guarda('genealogia:menu', ''); } else { raiz.dataset.menu = 'recolhido'; guarda('genealogia:menu', 'recolhido'); }
  }
  if (t.closest('[data-tema-troca]')) {
    const n = raiz.dataset.tema === 'escuro' ? 'claro' : 'escuro';
    raiz.dataset.tema = n; guarda('nossa-familia:tema', n); $('.quadro')?.contentWindow.location.reload();
  }
  const u = $('.usuario[open]'); if (u && !u.contains(t)) u.open = false;
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const u = $('.usuario[open]');
  if (u) { u.open = false; $('summary', u).focus(); } else if (menu?.classList.contains('aberto')) gaveta(false);
});

/* ---------- formulários ---------- */
let mexeu = false, enviando = false;
document.addEventListener('input', e => { if (e.target.closest('form.ficha')) mexeu = true; });
addEventListener('beforeunload', e => { if (mexeu && !enviando) e.preventDefault(); });
document.addEventListener('submit', e => {
  const c = e.submitter?.dataset.confirma;
  if (c && !confirm(c)) { e.preventDefault(); return; }
  if (e.target.dataset.enviando) { e.preventDefault(); return; } // dois cliques não gravam duas vezes
  e.target.dataset.enviando = 1; enviando = true;
  if (e.target.dataset.espera && e.submitter) { e.submitter.textContent = e.target.dataset.espera; e.submitter.setAttribute('aria-busy', 'true'); }
});
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

document.addEventListener('click', async e => {
  const mais = e.target.closest('[data-mais]'), tira = e.target.closest('[data-tira]'), copia = e.target.closest('[data-copia]'), sugere = e.target.closest('[data-sugere]');
  if (mais) {
    const f = mais.closest('[data-repete]'), n = mais.dataset.proximo++;
    const v = $('template', f).content.cloneNode(true);
    for (const x of $$('[name],[id],[for],[aria-describedby]', v)) for (const a of ['name', 'id', 'for', 'aria-describedby']) if (x.hasAttribute(a)) x.setAttribute(a, x.getAttribute(a).replace('__n__', n));
    $('.linhas', f).append(v); $('.linha:last-child input:not([type=hidden]),.linha:last-child select', f).focus(); mexeu = true;
  }
  if (tira) { const f = tira.closest('[data-repete]'); tira.closest('.linha').remove(); $('[data-mais]', f).focus(); mexeu = true; }
  if (copia) {
    const i = document.getElementById(copia.dataset.copia); i.select();
    try { await navigator.clipboard.writeText(i.value); copia.textContent = 'Copiado'; } catch { copia.textContent = 'Use Ctrl+C'; }
  }
  if (sugere) { const t = $('#pergunta'); t.value = sugere.textContent; t.focus(); }
});
for (const t of $$('[data-hora]')) t.textContent = new Date(t.dateTime).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

/* ---------- foto ---------- */
const caixa = $('[data-foto]');
if (caixa) {
  const campo = $('[name=foto]', caixa), ver = $('[data-foto-ver]', caixa), recado = $('[data-foto-recado]', caixa), tira = $('[data-foto-tira]', caixa);
  const reduz = async arq => {
    const b = await createImageBitmap(arq);
    for (const [lado, q] of [[2400, .85], [2000, .78], [1600, .7]]) {
      const k = Math.min(1, lado / Math.max(b.width, b.height)), c = document.createElement('canvas');
      c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
      const r = await new Promise(ok => c.toBlob(ok, 'image/jpeg', q));
      if (r && r.size < 2.9e6) return r;
    }
    throw 0;
  };
  $('#arquivo').addEventListener('change', async e => {
    const arq = e.target.files[0]; if (!arq) return;
    const salvar = $$('.acoes button'); salvar.forEach(b => { b.disabled = true; });
    recado.textContent = 'Enviando a foto…';
    try {
      let f; try { f = await reduz(arq); } catch { throw new Error('Não consegui abrir este arquivo como foto. Use JPG, PNG ou WebP.'); }
      const r = await fetch(caixa.dataset.foto, { method: 'POST', body: f, headers: { 'Content-Type': 'application/octet-stream' } });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.foto) throw new Error(j.erro || 'A foto não subiu. Tente de novo.');
      campo.value = j.foto; ver.src = `${caixa.dataset.foto}/${j.foto}`; ver.hidden = false; tira.hidden = false; mexeu = true;
      recado.textContent = 'Foto pronta. Falta salvar o documento.';
    } catch (x) { recado.textContent = x instanceof TypeError ? 'Sem conexão. Tente de novo.' : x.message; }
    e.target.value = ''; salvar.forEach(b => { b.disabled = false; });
  });
  tira.addEventListener('click', () => { campo.value = ''; ver.hidden = true; ver.removeAttribute('src'); tira.hidden = true; mexeu = true; recado.textContent = 'A foto sai quando você salvar.'; });
}
