/* Vivaville Marseille, Provence & Côte d’Azur — personnalisation « Pour toi ».
 *
 * Conformité (RGPD + art. 82 loi Informatique et Libertés, lignes directrices CNIL) :
 * - aucune donnée ne quitte l'appareil : pas de serveur, pas de cookie HTTP, pas de traceur tiers ;
 * - les goûts que la personne choisit elle-même (« Mes envies ») sont mémorisés en localStorage pour
 *   rendre le service qu'elle demande explicitement : stockage strictement nécessaire, exempté de consentement ;
 * - l'apprentissage à partir des clics est DÉSACTIVÉ par défaut et ne s'active que sur action volontaire
 *   (consentement libre, spécifique, retirable à tout moment) ;
 * - un bouton « Tout effacer » supprime toutes les données locales.
 */
(function () {
  var CLE = "vv_marseille_prefs_v1", CLE_CLICS = "vv_marseille_clics_v1";
  var RAC = (document.body && document.body.dataset.racine) || "";
  document.addEventListener("DOMContentLoaded", function () { RAC = document.body.dataset.racine || ""; });
  var CATS = {concert: "🎵 Concerts", spectacle: "🎭 Spectacles", musee: "🖼️ Expos & musées", enfants: "🧸 Enfants",
    atelier: "✂️ Ateliers", conference: "🎤 Conférences", sport: "⚽ Sport", balade: "🌳 Balades & nature",
    salon: "🛍️ Salons", festival: "🎉 Festivals", soiree: "🌙 Soirées", cinema: "🎬 Cinéma", marche: "🧺 Marchés"};
  var MOIS = ["janv.", "févr.", "mars", "avril", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  var JOURS = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];

  function lire(k, def) { try { return JSON.parse(localStorage.getItem(k)) || def; } catch (e) { return def; } }
  function ecrire(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function prefs() { return lire(CLE, null); }
  function clics() { return lire(CLE_CLICS, {}); }
  function esc(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]; }); }

  /* ---------- apprentissage par clics (opt-in) ---------- */
  document.addEventListener("click", function (ev) {
    var p = prefs();
    if (!p || !p.apprendre) return;
    var li = ev.target.closest && ev.target.closest("[data-cat]");
    var a = ev.target.closest && ev.target.closest("a");
    if (!li || !a) return;
    var c = clics();
    c[li.dataset.cat] = (c[li.dataset.cat] || 0) + 1;
    ecrire(CLE_CLICS, c);
  });

  /* ---------- score d'un événement ---------- */
  function score(e, p, c) {
    var s = 0;
    if (p.cats.length && p.cats.indexOf(e.c) > -1) s += 10;
    var proche = (e.as && e.as.length ? e.as : [e.a]).some(function (a) { return p.arrs.indexOf(a) > -1; });   // sortie à plusieurs lieux
    if (p.arrs.length && proche) s += 6;
    if (p.enfants && e.c === "enfants") s += 6;
    if (p.apprendre && c[e.c]) s += Math.min(c[e.c], 8);
    if (p.gratuit && !e.g) return -1;
    if (p.cats.length && p.cats.indexOf(e.c) === -1 && !(p.enfants && e.c === "enfants") && !(p.apprendre && c[e.c])) return -1;
    if (p.arrs.length && !proche) s -= 4;
    return s;
  }

  /* ---------- panneau « Mes envies » ---------- */
  function panneau() {
    var p = prefs() || {cats: [], arrs: [], gratuit: false, enfants: false, apprendre: false};
    var d = document.createElement("dialog");
    d.className = "perso";
    var chips = Object.keys(CATS).map(function (k) {
      return '<button type="button" class="chip" data-k="' + k + '" aria-pressed="' + (p.cats.indexOf(k) > -1) + '">' + CATS[k] + "</button>";
    }).join("");
    var arrs = "";
    for (var i = 1; i <= 16; i++) arrs += '<button type="button" class="chip rond" data-a="' + i + '" aria-pressed="' + (p.arrs.indexOf(i) > -1) + '">' + i + "</button>";
    d.innerHTML = '<form method="dialog"><h2>✨ Mes envies</h2>' +
      '<p class="petit">Tes choix restent <b>sur cet appareil</b> : rien n\'est envoyé, aucun cookie publicitaire.</p>' +
      "<h3>Ce que tu kiffes</h3><div class=\"chips wrapc\">" + chips + "</div>" +
      "<h3>Tes quartiers</h3><div class=\"chips wrapc\">" + arrs + "</div>" +
      '<label class="opt"><input type="checkbox" name="gratuit"' + (p.gratuit ? " checked" : "") + "> 💸 Seulement le gratuit</label>" +
      '<label class="opt"><input type="checkbox" name="enfants"' + (p.enfants ? " checked" : "") + "> 🧸 Je sors avec des enfants</label>" +
      '<label class="opt consent"><input type="checkbox" name="apprendre"' + (p.apprendre ? " checked" : "") + "> 🧠 Affiner avec mes clics " +
      '<small>Facultatif. Mémorise les types de sorties sur lesquelles tu cliques, sur cet appareil uniquement. Désactivable à tout moment.</small></label>' +
      '<div class="act"><button class="btn go" value="ok">C\'est parti !</button>' +
      '<button type="button" class="btn info" data-raz>Tout effacer</button></div></form>';
    document.body.appendChild(d);
    d.addEventListener("click", function (ev) {
      var b = ev.target.closest("button.chip");
      if (b) b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
      if (ev.target.hasAttribute("data-raz")) {
        localStorage.removeItem(CLE); localStorage.removeItem(CLE_CLICS); d.close(); location.reload();
      }
      if (ev.target === d) d.close();
    });
    d.addEventListener("close", function () {
      if (d.returnValue !== "ok") { d.remove(); return; }
      var f = d.querySelector("form");
      var n = {
        cats: [].map.call(d.querySelectorAll("[data-k][aria-pressed=true]"), function (x) { return x.dataset.k; }),
        arrs: [].map.call(d.querySelectorAll("[data-a][aria-pressed=true]"), function (x) { return +x.dataset.a; }),
        gratuit: f.gratuit.checked, enfants: f.enfants.checked, apprendre: f.apprendre.checked
      };
      if (!n.apprendre) localStorage.removeItem(CLE_CLICS);   // retrait du consentement = effacement
      ecrire(CLE, n);
      d.remove();
      location.reload();
    });
    d.showModal();
  }

  /* ---------- section « Pour toi » (accueil) ---------- */
  function carte(e) {
    var d = new Date(e.d), f = new Date(e.f), auj = new Date(); auj.setHours(0, 0, 0, 0);
    var dt = (d < auj && f >= auj)
      ? '<span class="dt long"><small>jusqu\'au</small><b>' + f.getDate() + " " + MOIS[f.getMonth()] + "</b></span>"
      : '<span class="dt"><small>' + JOURS[d.getDay()] + " " + MOIS[d.getMonth()] + "</small><b>" + d.getDate() + "</b></span>";
    var lien = e.fi ? RAC + "sortie/" + e.fi : e.u;
    var resa = '<a class="btn go voir" href="' + esc(lien) + '">Voir</a>';   // Réserver uniquement sur la fiche
    return '<article class="card" data-fi="' + esc(e.fi || "") + '" data-cat="' + e.c + '" data-id="' + esc(e.id) + '" data-u="' + esc(e.u) + '"><a class="poster' + (e.im ? " has-ph" : "") + '" href="' + esc(lien) + '" style="background:' + e.bg + '">' +
      (e.im ? '<img class="ph" src="' + esc(/^https?:/.test(e.im) ? e.im : RAC + e.im) + '" alt="" loading="lazy" decoding="async" ' +
        'onerror="this.parentNode.classList.remove(\'has-ph\');this.nextSibling&&this.nextSibling.remove();this.remove()">' +
        '<span class="credit">' + esc(e.ic || "") + "</span>" : "") +
      dt + (e.cl ? '<span class="cat">' + e.em + " " + esc(e.cl) + "</span>" : "") + '<span class="emo">' + e.em + "</span></a>" +
      '<div class="body"><h3><a href="' + esc(lien) + '">' + esc(e.t) + '</a></h3><div class="lieu">📍 ' + esc(e.l) +
      '</div><div class="actions">' + (e.p ? '<span class="pill ' + (e.g ? "free" : "paid") + '">' + esc(e.p) + "</span>" : "") + ACTS + resa + "</div></div></article>";
  }

  function pourToi() {
    var zone = document.getElementById("pour-toi");
    if (!zone) return;
    var p = prefs();
    if (!p) {
      zone.innerHTML = '<div class="invite"><div><b>✨ Des sorties rien que pour toi</b><p>Dis-nous ce que tu aimes et où tu traînes : on trie les ' +
        'sorties pour toi. Tout reste sur ton appareil.</p></div><button class="btn go" data-perso>Je personnalise</button></div>';
      return;
    }
    zone.innerHTML = '<p class="compte">Chargement de tes sorties…</p>';
    fetch(RAC + "evenements.json").then(function (r) { return r.json(); }).then(function (data) {
      var c = clics(), now = Date.now();
      var liste = data.evenements.filter(function (e) { return new Date(e.f).getTime() > now; })
        .map(function (e) { e.s = score(e, p, c); return e; })
        .filter(function (e) { return e.s >= 0; })
        .sort(function (a, b) { return b.s - a.s || new Date(a.d) - new Date(b.d); });
      var vus = {}, choix = [], cap = Math.max(3, Math.ceil(12 / Math.max(1, p.cats.length)));
      liste.forEach(function (e) { if (choix.length < 12 && (vus[e.c] || 0) < cap) { vus[e.c] = (vus[e.c] || 0) + 1; choix.push(e); } });
      zone.innerHTML = (choix.length ? '<div class="rail">' + choix.map(carte).join("") + "</div>"
        : '<p class="compte">Rien ne colle à tes envies ces jours-ci… élargis un peu ? 🙃</p>') +
        '<p class="compte"><button class="lien" data-perso>Modifier mes envies</button></p>';
      zone.querySelectorAll(".card").forEach(function (el, i) {
        var e = choix[i];
        el._ev = {id: e.id, fi: e.fi, t: e.t, u: e.u, d: e.d, f: e.f, l: e.ad || e.l, p: e.p, c: e.c, g: e.g, bg: e.bg, em: e.em, r: e.r, cl: e.cl};
      });
      marquerFavs(zone);
    }).catch(function () { zone.innerHTML = ""; });
  }

  /* ---------- filtre « Pour toi » sur les listes ---------- */
  function filtreListes() {
    var p = prefs(), chips = document.querySelector(".chips");
    if (!p || !chips || !document.querySelector("ul.ev")) return;
    var b = document.createElement("button");
    b.className = "chip toi"; b.dataset.f = "toi"; b.setAttribute("aria-pressed", "false"); b.textContent = "✨ Pour toi";
    chips.insertBefore(b, chips.children[1] || null);
    var c = clics();
    document.querySelectorAll("ul.ev li").forEach(function (li) {
      var e = {c: li.dataset.cat, a: +li.dataset.a || null, as: li.dataset.m ? li.dataset.m.split("|").map(function (z) { return +z.split("~")[1]; }) : null, g: li.dataset.g === "1"};
      li.dataset.toi = score(e, p, c) >= 0 ? "1" : "0";
    });
  }

  /* ---------- favoris, agenda, partage (tout sur l'appareil) ---------- */
  var CLE_FAV = "vv_marseille_fav_v1";
  function favs() { return lire(CLE_FAV, {}); }

  function toast(msg) {
    var t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("on");
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove("on"); }, 2200);
  }

  function depuisEl(el) {
    var a = el.querySelector(".t a, h3 a");
    return {id: el.dataset.id, fi: el.dataset.fi || "", t: (a ? a.textContent : "") || ((el.querySelector("h1") || {}).textContent || ""), u: el.dataset.u, d: el.dataset.d, f: el.dataset.f,
      l: el.dataset.l, p: el.dataset.p, c: el.dataset.cat, g: el.dataset.g === "1",
      bg: (el.querySelector(".poster, .thumb, .fposter") || {style: {}}).style.background,
      em: ((el.querySelector(".emo") || {}).textContent || "✨"),
      r: ((el.querySelector("a.btn.go") || {}).href || "")};
  }

  function majCompteur() {
    var n = Object.keys(favs()).length, s = document.getElementById("nbfav");
    if (s) s.textContent = n ? n : "";
  }

  function marquerFavs(racine) {
    var f = favs();
    (racine || document).querySelectorAll("[data-id]").forEach(function (el) {
      var b = el.querySelector('[data-act="fav"]');
      if (b) { var on = !!f[el.dataset.id]; b.setAttribute("aria-pressed", on); b.textContent = on ? "♥" : "♡"; }
    });
  }

  function icsDate(s) {
    // heure murale de Paris (la source porte parfois un décalage faux) : on écrit l'heure locale avec TZID
    if (!s) return null;
    if (s.length <= 10) return {v: s.replace(/-/g, ""), jour: true};
    return {v: s.slice(0, 19).replace(/[-:]/g, ""), jour: false};
  }

  function ics(e) {
    var a = icsDate(e.d), b = icsDate(e.f) || a;
    if (!a) return;
    function esc2(x) { return String(x || "").replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n"); }
    var L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Vivaville Marseille, Provence & Côte d’Azur//FR", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
      "UID:" + (e.id || Date.now()).replace(/[^a-z0-9:]/gi, "") + "@vivaville-marseille",
      "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""),
      a.jour ? "DTSTART;VALUE=DATE:" + a.v : "DTSTART;TZID=Europe/Paris:" + a.v,
      b.jour ? "DTEND;VALUE=DATE:" + b.v : "DTEND;TZID=Europe/Paris:" + b.v,
      "SUMMARY:" + esc2(e.t), "LOCATION:" + esc2(e.l), "URL:" + e.u,
      "DESCRIPTION:" + esc2((e.p ? e.p + " – " : "") + "Fiche Vivaville Marseille, Provence & Côte d’Azur : " + e.u),
      "END:VEVENT", "END:VCALENDAR"];
    var blob = new Blob([L.join("\r\n")], {type: "text/calendar;charset=utf-8"});
    var a2 = document.createElement("a");
    a2.href = URL.createObjectURL(blob);
    a2.download = (e.t || "sortie").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 50) + ".ics";
    document.body.appendChild(a2); a2.click(); a2.remove();
    toast("📅 Ajouté : ouvre le fichier pour l'enregistrer dans ton agenda");
  }

  function partager(e) {
    var data = {title: e.t, text: e.t + (e.p ? " (" + e.p + ")" : "") + " — repéré sur Vivaville Marseille, Provence & Côte d’Azur", url: e.u};
    if (navigator.share) { navigator.share(data).catch(function () {}); return; }
    var txt = data.text + " " + data.url;
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { toast("🔗 Lien copié, colle-le à tes potes !"); });
  }

  document.addEventListener("click", function (ev) {
    if (ev.target.closest && ev.target.closest("[data-perso]")) { panneau(); return; }
    var b = ev.target.closest && ev.target.closest("[data-act]");
    if (!b) return;
    var el = b.closest("[data-id]");
    if (!el) return;
    ev.preventDefault();
    var e = el._ev || depuisEl(el), act = b.dataset.act;
    if (act === "fav") {
      var f = favs();
      if (f[e.id]) { delete f[e.id]; toast("Retiré des favoris"); } else { f[e.id] = e; toast("♥ Ajouté à tes favoris"); }
      ecrire(CLE_FAV, f); marquerFavs(); majCompteur();
      if (document.getElementById("favoris")) pageFavoris();
    } else if (act === "cal") { ics(e); } else if (act === "share") { partager(e); }
  });

  var ACTS = '<span class="acts"><button class="ico" data-act="fav" aria-label="Ajouter aux favoris">♡</button>' +
    '<button class="ico" data-act="cal" aria-label="Ajouter à mon agenda">📅</button>' +
    '<button class="ico" data-act="share" aria-label="Partager">↗</button></span>';

  function pageFavoris() {
    var zone = document.getElementById("favoris");
    if (!zone) return;
    var now = Date.now(), f = favs();
    var liste = Object.keys(f).map(function (k) { return f[k]; })
      .sort(function (a, b) { return new Date(a.d) - new Date(b.d); });
    if (!liste.length) {
      zone.innerHTML = '<div class="invite"><div><b>Aucun favori pour l\'instant</b><p>Clique sur ♡ sur une sortie pour la garder ici.</p></div>' +
        '<a class="btn go" href="cette-semaine.html">Explorer la semaine</a></div>';
      return;
    }
    zone.innerHTML = '<div class="cards">' + liste.map(function (e) {
      var passe = e.f && new Date(e.f).getTime() < now;
      return carte({fi: e.fi, t: e.t, u: e.u, r: e.r, c: e.c, l: e.l, p: e.p || "", g: e.g, d: e.d, f: e.f, em: e.em, bg: e.bg || "#7f8cff", cl: passe ? "Terminé" : "", id: e.id});
    }).join("") + "</div>";
    zone.querySelectorAll(".card").forEach(function (el, i) { el._ev = liste[i]; });
    marquerFavs(zone);
  }

  function ajouterActions(racine) {
    // boutons ♡ 📅 ↗ ajoutés ici plutôt que dans le HTML : pages listes bien plus légères
    (racine || document).querySelectorAll("[data-id]").forEach(function (el) {
      if (el.querySelector(".acts")) return;
      var zone = el.querySelector(".m3, .actions");
      if (!zone) return;
      var resa = zone.querySelector("a.btn.go");
      var tmp = document.createElement("span"); tmp.innerHTML = ACTS;
      zone.insertBefore(tmp.firstChild, resa || null);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    ajouterActions(); pourToi(); filtreListes(); marquerFavs(); majCompteur(); pageFavoris();
  });
})();
