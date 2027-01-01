// Arcade section, play only: shuffled cards, "played" marks, copy buttons. Put the script tag right after the section, so cards never jump.
// Without this file every game still opens. Nothing is sent anywhere.
(() => {
  const box = document.getElementById('arcade'); if (!box) return;
  const list = box.querySelector('.arc-grid'), cards = new Map([...box.querySelectorAll('.arc-card')].map(c => [c.dataset.game, c])), ids = [...cards.keys()], KEY = 'arcade.play.v1';
  const known = a => Array.isArray(a) ? [...new Set(a.filter(x => cards.has(x)))] : [];
  let order = [], played = [];
  // Games open in this same tab, so the page may be rebuilt on the way back. Two places remember the marks: storage, and the
  // browser's own history entry of this page, which still works when an in-app browser blocks storage.
  const fromStorage = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, fromHistory = () => { try { return history.state?.arcade || {}; } catch { return {}; } };
  const load = () => { const s = fromStorage(), h = fromHistory(); played = known([...played, ...known(s.played), ...known(h.played)]); if (!order.length) order = [known(s.order), known(h.order)].find(o => o.length === ids.length) || []; };
  const save = () => { const data = { order, played }; try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {} try { history.replaceState({ ...history.state, arcade: data }, ''); } catch {} };

  load(); if (!order.length) { order = [...ids]; for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } }
  for (const id of order) list.append(cards.get(id)); save();

  const paint = () => { for (const id of played) cards.get(id).querySelector('.arc-done').hidden = false; };
  const open = id => { if (!played.includes(id)) played.push(id); save(); };
  for (const [id, c] of cards) { const a = c.querySelector('.arc-play'); a.addEventListener('click', () => open(id)); a.addEventListener('auxclick', e => e.button === 1 && open(id)); }
  const back = () => { load(); paint(); }; addEventListener('pageshow', back); addEventListener('focus', back); document.addEventListener('visibilitychange', () => document.hidden || back()); paint();

  for (const b of box.querySelectorAll('.arc-copy')) {
    const text = b.parentElement.querySelector('.arc-prompt'), said = b.parentElement.querySelector('.arc-said'); b.hidden = false;
    b.addEventListener('click', async () => {
      let ok = false; try { await navigator.clipboard.writeText(text.textContent); ok = true; } catch { // older and in-app browsers: select the text, then ask for a copy
        const r = document.createRange(), s = getSelection(); r.selectNodeContents(text); s.removeAllRanges(); s.addRange(r); try { ok = document.execCommand('copy'); } catch {} if (ok) s.removeAllRanges(); }
      said.textContent = ok ? 'ก๊อปแล้ว' : 'ก๊อปให้ไม่ได้ กดค้างที่ข้อความแล้วก๊อปเองได้เลย';
    });
  }
})();
