/* Pílulas de revisão: vídeos curtos em tela cheia, no formato de reels.
   Módulo independente do app.js: observa a tela e acrescenta os cartões.
   Para publicar uma pílula nova: suba pilula-N.mp4 e pilula-N.jpg nesta pasta e inclua uma linha em LISTA. */
(() => {
  const LISTA = [
    { n: 1, titulo: 'Agência, governança e o Decreto', seg: 95 },
    { n: 2, titulo: 'Princípios, premissas e referências', seg: 98 },
    { n: 3, titulo: 'Governança em rede e cooperação', seg: 83 }
  ];
  const V = '1';
  const pasta = new URL('.', document.currentScript.src).href;
  const arq = (p, ext) => pasta + 'pilula-' + p.n + '.' + ext + '?v=' + V;
  const tempo = (s) => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
  const PLAY = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  const root = document.getElementById('app');

  const css = document.createElement('style');
  css.textContent = `
.pil{display:flex;align-items:center;gap:14px;width:100%;text-align:left;font:inherit;color:var(--text);cursor:pointer;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:12px}
.pil-capa{position:relative;width:66px;height:117px;border-radius:12px;overflow:hidden;flex:none;border:1px solid var(--line);background:#FCFCF9}
.pil-capa img{width:100%;height:100%;object-fit:cover;display:block}
.pil-capa i{position:absolute;inset:0;margin:auto;width:36px;height:36px;border-radius:50%;background:#12365B;color:#fff;display:flex;align-items:center;justify-content:center}
.pil-capa i svg{width:18px;height:18px}
.pil-t{font:700 17px/1.2 "Inter Tight",Inter,sans-serif}
.pil-fila{display:flex;gap:10px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}.pil-fila::-webkit-scrollbar{display:none}
.pil-mini{width:104px;flex:none;border:0;background:none;padding:0;font:inherit;color:var(--text);text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:6px}
.pil-mini .pil-capa{width:104px;height:150px}.pil-mini .pil-capa img{object-position:top}
.pil-mini b{font-size:13px;line-height:1.25;font-weight:600}
.pilv{--alt:min(100dvh,177.78vw);--dir:calc(50vw - var(--alt)*.28125 + 12px);position:fixed;inset:0;z-index:60;background:#0F2645;color:#fff;font-family:Inter,system-ui,sans-serif}
.pilv-rolo{height:100%;overflow-y:auto;scroll-snap-type:y mandatory;overscroll-behavior:contain;scrollbar-width:none}.pilv-rolo::-webkit-scrollbar{display:none}
.pilv-item{height:100%;scroll-snap-align:start;scroll-snap-stop:always;display:flex;align-items:center;justify-content:center;position:relative}
.pilv-item video{width:100%;height:100%;object-fit:contain;display:block}
.pilv-item .pilv-play{position:absolute;inset:0;margin:auto;width:76px;height:76px;border-radius:50%;border:0;background:rgba(18,54,91,.88);color:#fff;display:flex;align-items:center;justify-content:center;pointer-events:none}
.pilv-item .pilv-play svg{width:36px;height:36px}.pilv-item.toca .pilv-play{display:none}
.pilv-erro{position:absolute;left:24px;right:24px;bottom:22%;text-align:center;background:#263746;border-radius:12px;padding:12px;font-size:14px;line-height:1.4}
.pilv-lado{position:absolute;right:var(--dir);display:flex;gap:10px;z-index:2}.pilv-topo{top:calc(10px + env(safe-area-inset-top))}.pilv-pe{bottom:calc(50dvh - var(--alt)*.5 + var(--alt)*.085)}
.pilv-lado button{width:46px;height:46px;border-radius:50%;border:0;background:rgba(18,54,91,.88);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}
.pilv-lado button:disabled{opacity:.35}`;
  document.head.appendChild(css);

  // ---------- cartões nas telas ----------
  const capa = (p) => '<span class="pil-capa"><img src="' + arq(p, 'jpg') + '" alt="" loading="lazy"><i>' + PLAY + '</i></span>';
  function cartao(p) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pil'; b.dataset.pilula = p.n;
    b.innerHTML = capa(p) + '<span class="col g4 f1"><span class="peq" style="font-weight:700;color:var(--tealText)">Pílula da aula · ' + tempo(p.seg) + '</span><span class="pil-t">' + p.titulo + '</span><span class="peq mut">Os pontos principais, em vídeo, para relembrar.</span></span>';
    return b;
  }
  function fila() {
    const d = document.createElement('div');
    d.className = 'col g8'; d.dataset.pilula = 'fila';
    d.innerHTML = '<div class="rot">Pílulas para relembrar</div><div class="pil-fila">' + LISTA.map((p) => '<button type="button" class="pil-mini" data-abre="' + p.n + '" aria-label="Assistir à pílula da Aula ' + p.n + ': ' + p.titulo + '">' + capa(p) + '<b>Aula ' + p.n + ' · ' + tempo(p.seg) + '</b></button>').join('') + '</div>';
    return d;
  }
  function coloca() {
    if (root.querySelector('[data-pilula]')) return;
    const m = location.hash.match(/^#\/?([a-z]+)(?:[-/](\d+))?$/);
    // Só entra onde o conteúdo da aula já carregou, ou seja, para quem está logado e autorizado.
    const esq = root.querySelector('[data-act="audio"][data-id^="esquenta"]');
    if (m && m[1] === 'aula' && esq) {
      const p = LISTA.find((x) => x.n === Number(m[2])), alvo = esq.closest('.plum') || esq.closest('.card');
      if (p && alvo) alvo.after(cartao(p));
      return;
    }
    const lista = root.querySelector('.cab'), linha = root.querySelector('a.aula');
    if (lista && linha && root.querySelector('.nav') && (!m || m[1] === 'aulas')) {
      let bloco = lista; while (bloco.parentElement && !bloco.parentElement.classList.contains('app')) bloco = bloco.parentElement;
      bloco.before(fila());
    }
  }
  new MutationObserver(coloca).observe(root, { childList: true, subtree: true });
  coloca();
  root.addEventListener('click', (e) => {
    const b = e.target.closest('.pil,[data-abre]'); if (!b) return;
    abre(Number(b.dataset.abre || b.dataset.pilula));
  });

  // Se um áudio do app estiver tocando, para antes de abrir o vídeo.
  let somApp = null, somId = null;
  const tocaOriginal = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { if (this instanceof HTMLAudioElement) somApp = this; return tocaOriginal.apply(this, arguments); };
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b && b.dataset.act !== 'tema') somId = b.dataset.act === 'audio' ? b.dataset.id : null; }, true);
  function paraAudio() {
    if (!somApp || somApp.paused) return;
    const b = somId && [...root.querySelectorAll('[data-act="audio"]')].find((x) => x.dataset.id === somId);
    if (b) b.click(); else somApp.pause();
  }

  // ---------- tela cheia ----------
  let tela = null, volta = null;
  function abre(n) {
    if (tela) return;
    volta = document.activeElement;
    paraAudio();
    tela = document.createElement('div');
    tela.className = 'pilv'; tela.setAttribute('role', 'dialog'); tela.setAttribute('aria-modal', 'true'); tela.setAttribute('aria-label', 'Pílulas de revisão');
    const seta = (d) => '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
    tela.innerHTML = '<div class="pilv-rolo">' + LISTA.map((p) => '<div class="pilv-item" data-n="' + p.n + '"><video playsinline preload="none" poster="' + arq(p, 'jpg') + '" src="' + arq(p, 'mp4') + '" aria-label="Pílula da Aula ' + p.n + ': ' + p.titulo + '"></video><span class="pilv-play">' + PLAY + '</span></div>').join('') + '</div>' +
      '<div class="pilv-lado pilv-topo"><button type="button" data-v="fecha" aria-label="Fechar">' + seta('M6 6l12 12M18 6L6 18') + '</button></div><div class="pilv-lado pilv-pe"><button type="button" data-v="-1" aria-label="Pílula anterior">' + seta('M6 15l6-6 6 6') + '</button><button type="button" data-v="1" aria-label="Próxima pílula">' + seta('M6 9l6 6 6-6') + '</button></div>';
    document.body.appendChild(tela); document.documentElement.style.overflow = 'hidden';
    const rolo = tela.querySelector('.pilv-rolo'), itens = [...tela.querySelectorAll('.pilv-item')];
    let atual = Math.max(0, LISTA.findIndex((p) => p.n === n));
    const toca = (it) => { const v = it.querySelector('video'); const r = v.play(); if (r) r.catch(() => {}); };
    const marca = () => { tela.querySelector('[data-v="-1"]').disabled = atual === 0; tela.querySelector('[data-v="1"]').disabled = atual === itens.length - 1; };
    const vai = (i) => { if (itens[i]) itens[i].scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
    itens.forEach((it) => {
      const v = it.querySelector('video');
      v.addEventListener('play', () => { it.classList.add('toca'); const e = it.querySelector('.pilv-erro'); if (e) e.remove(); });
      v.addEventListener('pause', () => it.classList.remove('toca'));
      v.addEventListener('error', () => { if (it.querySelector('.pilv-erro')) return; const d = document.createElement('div'); d.className = 'pilv-erro'; d.textContent = 'O vídeo não carregou. Confira a internet e toque para tentar de novo.'; it.appendChild(d); });
      it.addEventListener('click', () => { if (v.error) v.load(); if (v.paused) toca(it); else v.pause(); });
    });
    rolo.scrollTop = itens[atual].offsetTop; marca(); toca(itens[atual]);
    const obs = new IntersectionObserver((es) => es.forEach((e) => {
      const i = itens.indexOf(e.target), v = e.target.querySelector('video');
      if (e.intersectionRatio >= .6) { if (i !== atual) { atual = i; v.currentTime = 0; marca(); toca(e.target); } }
      else if (!v.paused) v.pause();
    }), { root: rolo, threshold: [0, .6] });
    itens.forEach((it) => obs.observe(it));
    const tecla = (e) => {
      if (e.key === 'Escape') history.back();
      else if (e.key === 'ArrowDown') { e.preventDefault(); vai(atual + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); vai(atual - 1); }
      else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); itens[atual].click(); }
    };
    tela.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; if (b.dataset.v === 'fecha') history.back(); else vai(atual + Number(b.dataset.v)); });
    document.addEventListener('keydown', tecla);
    // O botão "voltar" do celular fecha o vídeo em vez de sair da tela.
    history.pushState({ pilula: true }, '');
    const fecha = () => {
      window.removeEventListener('popstate', fecha); document.removeEventListener('keydown', tecla); obs.disconnect();
      itens.forEach((it) => { const v = it.querySelector('video'); v.pause(); v.removeAttribute('src'); v.load(); });
      tela.remove(); tela = null; document.documentElement.style.overflow = ''; if (volta && volta.isConnected) volta.focus();
    };
    window.addEventListener('popstate', fecha);
    tela.querySelector('[data-v="fecha"]').focus();
  }
})();
