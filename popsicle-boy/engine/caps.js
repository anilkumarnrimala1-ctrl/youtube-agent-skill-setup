// caps.js — word-by-word captions in sync with the narration (1–2 words at a time, white with a heavy black outline)
export function chunks(VO, words, { minDur = .3, maxWords = 2 } = {}) {
  const out = [];
  for (const v of VO) {
    const W = words[v.id] ?? []; let i = 0;
    while (i < W.length) {
      let j = i + 1;
      while (j < W.length && j - i < maxWords && (W[j - 1][2] - W[i][1] < minDur || W[j - 1][0].replace(/\W/g, '').length <= 2) && !/[,.!?:;]$/.test(W[j - 1][0])) j++;
      out.push({ t0: v.t + W[i][1], t1: v.t + W[j - 1][2], text: W.slice(i, j).map(w => w[0]).join(' ') }); i = j;
    }
  }
  for (let k = 0; k < out.length; k++) out[k].t1 = Math.max(out[k].t1, Math.min(out[k].t0 + .45, out[k + 1]?.t0 ?? 1e9));   // hold short words a little
  return out;
}
// hot: a RegExp of key words to colour red (the payoff word of each line), e.g. /^(trick|panda|snowman)/i
export function drawCaption(g, CAPS, t, { y = 1330, size = 96, hot = null, hotCol = '#ff3b4a' } = {}) {
  const c = CAPS.find(c => t >= c.t0 && t < c.t1); if (!c) return null;
  const u = Math.min(1, (t - c.t0) / .08), s = .85 + .15 * u;
  g.save(); g.translate(540, y); g.scale(s, s); g.font = `900 ${size}px "Inter Display"`; g.textAlign = 'left'; g.textBaseline = 'middle';
  const words = c.text.split(' '), sp = g.measureText(' ').width, ws = words.map(w => g.measureText(w).width);
  let w = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1); if (w > 900) { g.scale(900 / w, 900 / w); }
  g.lineJoin = 'round'; let x = -w / 2;
  words.forEach((wd, i) => {
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillText(wd, x + 6, 9);
    g.lineWidth = 20; g.strokeStyle = '#000'; g.strokeText(wd, x, 0);
    g.fillStyle = hot && hot.test(wd.replace(/[^\w']/g, '')) ? hotCol : '#fff'; g.fillText(wd, x, 0); x += ws[i] + sp;
  });
  g.restore(); return c;
}
