(function () {
  "use strict";
  const CLE = "vof-progression-v1";
  const dossiers = window.VOF_DOSSIERS;
  const epreuves = dossiers.flatMap(d => d.epreuves.map(e => ({ ...e, dossier: d })));
  const total = epreuves.reduce((s, e) => s + e.points, 0);

  function lire() { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } }
  function ecrire(p) { try { localStorage.setItem(CLE, JSON.stringify(p)); } catch (e) { /* stockage indisponible */ } }
  let progression = lire();

  async function sha256(txt) {
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt));
      return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
    }
    return sha256Secours(txt);
  }
  // Repli si crypto.subtle n'est pas disponible (page ouverte hors contexte sécurisé)
  function sha256Secours(ascii) {
    const r = (v, n) => (v >>> n) | (v << (32 - n));
    const bytes = new TextEncoder().encode(ascii);
    const K = [], H = [];
    let p = 2;
    const estPremier = n => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
    while (K.length < 64) { if (estPremier(p)) { if (H.length < 8) H.push((Math.pow(p, 1 / 2) * 2 ** 32) | 0); K.push((Math.pow(p, 1 / 3) * 2 ** 32) | 0); } p++; }
    const l = bytes.length, nb = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(nb);
    m.set(bytes); m[l] = 0x80; const dv = new DataView(m.buffer); dv.setUint32(nb - 4, l * 8);
    for (let o = 0; o < nb; o += 64) {
      const w = new Array(64);
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) {
        const s0 = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
        const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      [a, b, c, d, e, f, g, h].forEach((v, i) => H[i] = (H[i] + v) | 0);
    }
    return H.map(v => (v >>> 0).toString(16).padStart(8, "0")).join("");
  }

  // ---------- navigation
  function montrer(vue) {
    document.querySelectorAll(".vue").forEach(v => v.classList.toggle("actif", v.id === "vue-" + vue));
    document.querySelectorAll("nav button").forEach(b => b.classList.toggle("actif", b.dataset.vue === vue));
    if (vue === "tableau") majTableau();
    window.scrollTo({ top: 0 });
  }
  document.querySelectorAll("[data-vue]").forEach(b => b.addEventListener("click", () => montrer(b.dataset.vue)));

  // ---------- rendu des dossiers
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function iconePiece(d) {
    if (d.apercu) return `<div class="apercu"><img src="${d.apercu}" alt="${esc(d.titre)}" loading="lazy"><span class="tampon-mini" data-tampon="${d.id}">À vérifier</span></div>`;
    const sym = d.piece ? (d.piece.type.includes("Audio") ? "♪" : "📄") : "?";
    const lib = d.piece ? d.piece.nom : "synthèse";
    return `<div class="icone-piece"><span>${sym}</span>${esc(lib)}<span class="tampon-mini" data-tampon="${d.id}" style="font-size:.9rem;margin-top:10px">À vérifier</span></div>`;
  }
  function rendre() {
    const zone = document.getElementById("liste-dossiers");
    zone.innerHTML = dossiers.map(d => {
      const pieces = [d.piece, d.piece2].filter(Boolean).map(p =>
        `<a href="${p.fichier}" download>⬇ ${esc(p.nom)}</a> <small>(${esc(p.type)})</small>`).join("<br>");
      return `<article class="dossier" id="${d.id}">
        <div>${iconePiece(d)}
          ${pieces ? `<div class="piece-boite"><b>Pièces à conviction</b><br>${pieces}</div>` : ""}
        </div>
        <div>
          <div class="num">${esc(d.numero)}</div>
          <h2>${esc(d.titre)}</h2>
          <p class="chapo">${esc(d.chapo)}</p>
          ${d.epreuves.map(e => `
            <div class="epreuve" id="ep-${e.id}">
              <h4><span>${esc(e.titre)}</span><span class="pts">${e.points} pts</span></h4>
              <p>${esc(e.enonce)}</p>
              <p class="indice" hidden>${esc(e.indice)}</p>
              <form class="saisie" data-ep="${e.id}">
                <input type="text" placeholder="VOF{...}" autocomplete="off" spellcheck="false" aria-label="Drapeau">
                <button type="submit">Valider</button>
                <button type="button" class="btn btn-indice">Indice</button>
              </form>
              <div class="retour"></div>
            </div>`).join("")}
        </div>
      </article>`;
    }).join("");
    zone.querySelectorAll(".btn-indice").forEach(b => b.addEventListener("click", () => {
      const ind = b.closest(".epreuve").querySelector(".indice"); ind.hidden = !ind.hidden;
    }));
    zone.querySelectorAll("form.saisie").forEach(f => f.addEventListener("submit", async ev => {
      ev.preventDefault();
      const id = f.dataset.ep, e = epreuves.find(x => x.id === id);
      const brut = f.querySelector("input").value.trim();
      const m = brut.match(/^vof\{(.*)\}$/i);
      const val = m ? "VOF{" + m[1].toLowerCase() + "}" : brut;
      const ret = f.parentElement.querySelector(".retour");
      if (!val) return;
      if ((await sha256(val)) === e.hash) {
        progression[id] = Date.now(); ecrire(progression);
        ret.className = "retour ok"; ret.textContent = "✔ Exact. Pièce versée au dossier.";
      } else {
        ret.className = "retour ko";
        ret.textContent = m ? "✘ Ce n'est pas ça. La rédactrice en chef fronce les sourcils." : "✘ Format attendu : VOF{...}";
      }
      majEtat();
    }));
    majEtat();
  }

  function points() { return epreuves.filter(e => progression[e.id]).reduce((s, e) => s + e.points, 0); }
  function majEtat() {
    epreuves.forEach(e => {
      const el = document.getElementById("ep-" + e.id); if (!el) return;
      const ok = !!progression[e.id];
      el.classList.toggle("reussie", ok);
      const inp = el.querySelector("input"); inp.disabled = ok; if (ok) inp.value = "drapeau validé";
      el.querySelector("button[type=submit]").disabled = ok;
    });
    dossiers.forEach(d => {
      const fini = d.epreuves.every(e => progression[e.id]);
      document.querySelectorAll(`[data-tampon="${d.id}"]`).forEach(t => {
        t.textContent = fini ? (d.id === "d5" ? "Démasqué" : "Faux") : "À vérifier";
      });
    });
    document.getElementById("score-mini").textContent = points() + " / " + total + " pts";
  }

  function majTableau() {
    const tb = document.querySelector("#tableau tbody");
    tb.innerHTML = epreuves.map(e => `<tr><td>${esc(e.dossier.numero)}</td><td>${esc(e.titre)}</td><td>${e.points}</td>
      <td class="${progression[e.id] ? "ok" : ""}">${progression[e.id] ? "✔ trouvé" : "—"}</td></tr>`).join("");
    const n = epreuves.filter(e => progression[e.id]).length;
    document.getElementById("jauge-barre").style.width = (100 * points() / total) + "%";
    document.getElementById("tableau-resume").textContent = `${n} drapeau(x) sur ${epreuves.length} — ${points()} points sur ${total}.`;
    document.getElementById("verdict-final").hidden = n !== epreuves.length;
  }
  document.getElementById("reinit").addEventListener("click", () => {
    if (confirm("Effacer toute ta progression ?")) { progression = {}; ecrire(progression); rendre(); majTableau(); }
  });

  rendre();
})();
