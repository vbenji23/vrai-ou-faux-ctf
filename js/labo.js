(function () {
  "use strict";
  const $ = id => document.getElementById(id);

  // ================= ELA =================
  let elaImage = null;
  const srcC = $("ela-src"), outC = $("ela-out");

  function chargerImage(url) {
    const img = new Image();
    img.onload = () => { elaImage = img; dessinerSource(); calculerEla(); };
    img.onerror = () => alert("Impossible de charger l'image. Si tu as ouvert la page en local (file://), utilise le bouton de sélection de fichier ou lance un petit serveur : python3 -m http.server");
    img.src = url;
  }
  function dessinerSource() {
    const w = elaImage.naturalWidth, h = elaImage.naturalHeight;
    [srcC, outC].forEach(c => { c.width = w; c.height = h; });
    srcC.getContext("2d").drawImage(elaImage, 0, 0);
  }
  let enCours = 0;
  function calculerEla() {
    if (!elaImage) return;
    const q = +$("ela-q").value / 100, amp = +$("ela-a").value, jeton = ++enCours;
    srcC.toBlob(blob => {
      const u = URL.createObjectURL(blob), re = new Image();
      re.onload = () => {
        if (jeton !== enCours) return;
        const w = srcC.width, h = srcC.height;
        const tmp = document.createElement("canvas"); tmp.width = w; tmp.height = h;
        const t = tmp.getContext("2d"); t.drawImage(re, 0, 0);
        const a = srcC.getContext("2d").getImageData(0, 0, w, h).data;
        const b = t.getImageData(0, 0, w, h).data;
        const o = outC.getContext("2d"), od = o.createImageData(w, h), d = od.data;
        for (let i = 0; i < a.length; i += 4) {
          d[i] = Math.min(255, Math.abs(a[i] - b[i]) * amp);
          d[i + 1] = Math.min(255, Math.abs(a[i + 1] - b[i + 1]) * amp);
          d[i + 2] = Math.min(255, Math.abs(a[i + 2] - b[i + 2]) * amp);
          d[i + 3] = 255;
        }
        o.putImageData(od, 0, 0); URL.revokeObjectURL(u);
      };
      re.src = u;
    }, "image/jpeg", q);
  }
  $("ela-fichier").addEventListener("change", e => { const f = e.target.files[0]; if (f) chargerImage(URL.createObjectURL(f)); });
  $("ela-piece").addEventListener("click", () => chargerImage("pieces/poignee.jpg"));
  ["ela-q", "ela-a"].forEach(id => $(id).addEventListener("input", () => { $(id + "-v").textContent = $(id).value; calculerEla(); }));

  // ================= Spectrogramme =================
  const specC = $("spec-out"), etat = $("spec-etat");
  let signal = null, frequence = 44100;

  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit;
      if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let k = 0; k < len / 2; k++) {
          const a = i + k, b = a + len / 2;
          const tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
          re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
          const ncr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = ncr;
        }
      }
    }
  }
  function couleur(v) { // palette « fer chaud »
    const r = Math.min(255, v * 3 * 255), g = Math.min(255, Math.max(0, (v * 3 - 1) * 255)), b = Math.min(255, Math.max(0, (v * 3 - 2) * 255) + (v < .33 ? v * 200 : 0));
    return [r, g, b];
  }
  function dessinerSpectre() {
    if (!signal) return;
    const N = 1024, W = specC.width, H = specC.height, ctx = specC.getContext("2d");
    const img = ctx.createImageData(W, H), d = img.data, contraste = +$("spec-c").value;
    const fen = new Float32Array(N).map((_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1)));
    const pas = Math.max(1, Math.floor((signal.length - N) / W));
    const re = new Float32Array(N), im = new Float32Array(N), db = new Float32Array(W * H);
    let max = -Infinity;
    for (let x = 0; x < W; x++) {
      const o = x * pas;
      for (let i = 0; i < N; i++) { re[i] = (signal[o + i] || 0) * fen[i]; im[i] = 0; }
      fft(re, im);
      for (let y = 0; y < H; y++) {
        const k = Math.floor((1 - y / H) * (N / 2 - 1));
        const v = 20 * Math.log10(Math.sqrt(re[k] * re[k] + im[k] * im[k]) + 1e-9);
        db[y * W + x] = v; if (v > max) max = v;
      }
    }
    const plage = 90 - contraste * 7; // contraste élevé = plage dynamique réduite
    for (let i = 0; i < W * H; i++) {
      const v = Math.max(0, Math.min(1, (db[i] - (max - plage)) / plage));
      const [r, g, b] = couleur(v), p = i * 4;
      d[p] = r; d[p + 1] = g; d[p + 2] = b; d[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.font = "12px monospace";
    for (let f = 0; f <= frequence / 2; f += 4000) { const y = H * (1 - f / (frequence / 2)); ctx.fillText((f / 1000) + " kHz", 4, Math.max(12, y - 2)); }
    etat.textContent = `Durée : ${(signal.length / frequence).toFixed(1)} s · fréquence d'échantillonnage : ${frequence} Hz · axe vertical 0 → ${frequence / 2000} kHz`;
  }
  async function chargerAudio(buf) {
    etat.textContent = "Décodage…";
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext, ac = new Ctx();
      const audio = await ac.decodeAudioData(buf);
      signal = audio.getChannelData(0); frequence = audio.sampleRate; ac.close && ac.close();
      dessinerSpectre();
    } catch (e) { etat.textContent = "Impossible de décoder ce fichier audio."; }
  }
  $("spec-fichier").addEventListener("change", async e => { const f = e.target.files[0]; if (f) chargerAudio(await f.arrayBuffer()); });
  $("spec-piece").addEventListener("click", async () => {
    try { const r = await fetch("pieces/aveu.wav"); chargerAudio(await r.arrayBuffer()); }
    catch (e) { etat.textContent = "Chargement impossible en local (file://) : sélectionne le fichier avec le bouton, ou lance python3 -m http.server."; }
  });
  $("spec-c").addEventListener("input", () => { $("spec-c-v").textContent = $("spec-c").value; dessinerSpectre(); });
})();
