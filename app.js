const $ = (s) => document.querySelector(s);
const lade = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const speichere = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const idVon = (e) => e.art + ":" + e.titel.trim().toLowerCase();
const ARTEN = { film: "Film", serie: "Serie", essen: "Restaurant" };
// Adresse eines Eintrags, z. B. "Sasaya" → "sasaya", "L’amour ouf" → "lamour-ouf"
const slug = (e) => e.titel.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
  .normalize("NFD").replace(/[̀-ͯ’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const basis = window.KRAEUTER.map((e) => ({ ...e, id: idVon(e) }));
console.assert(new Set(window.KRAEUTER.map(slug)).size === window.KRAEUTER.length, "Zwei Einträge haben dieselbe Adresse (#…), bitte einen Titel ändern");
// Abgehakt: "erledigt: true" in data.js gilt für alle Geräte, lokale Klicks überschreiben das.
const status = lade("kl-status", {});
const ausDatei = new Set(basis.filter((e) => e.erledigt).map((e) => e.id));
const erledigt = {
  has: (id) => (id in status ? status[id] : ausDatei.has(id)),
  setze: (id, wert) => { status[id] = wert; speichere("kl-status", status); },
};
const poster = lade("kl-poster", {});
const zustand = { tab: "film", suche: "", filter: null };

const alle = () => basis;
const finde = (id) => alle().find((x) => x.id === id);
const artVonTab = (tab) => (tab === "karte" ? "essen" : tab);
const filterFeld = (tab) => (artVonTab(tab) === "essen" ? "bezirk" : "genre");
const verb = (e) => (e.art === "essen" ? "Gegessen" : "Gesehen");
const wo = (e) => (e.kueche && e.bezirk ? `${e.kueche} in ${e.bezirk}` : e.kueche || e.bezirk || "");

function sichtbar() {
  const q = zustand.suche.toLowerCase();
  const art = artVonTab(zustand.tab), feld = filterFeld(zustand.tab);
  return alle()
    .filter((e) => e.art === art)
    .filter((e) => !zustand.filter || e[feld] === zustand.filter)
    .filter((e) => !q || [e.titel, e.genre, e.bezirk, e.kueche, e.notiz, e.adresse, e.empfehlung, e.info].join(" ").toLowerCase().includes(q))
    .sort((a, b) => erledigt.has(a.id) - erledigt.has(b.id));
}

const mapsLink = (e) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([e.titel, e.adresse, "Berlin"].filter(Boolean).join(", "));
const streamLink = (e) => "https://www.justwatch.com/de/Suche?q=" + encodeURIComponent(e.titel);
const dauer = (min) => (!min ? "" : min < 60 ? `${min} Min.` : `${Math.floor(min / 60)} Std. ${min % 60 ? `${min % 60} Min.` : ""}`.trim());
const trailerLink = (e) => "https://www.youtube.com/results?search_query=" + encodeURIComponent([e.titel, e.jahr, "Trailer"].filter(Boolean).join(" "));
const link = (e) => (e.art === "essen" ? mapsLink(e) : streamLink(e));
const bildVon = (e) => e.bild || poster[e.id] || "";

function posterHtml(e) {
  const src = bildVon(e);
  return src
    ? `<img class="poster" src="${esc(src)}" alt="" loading="lazy" referrerpolicy="no-referrer">`
    : `<div class="poster" aria-hidden="true">${esc(e.titel)}</div>`;
}
const hakenHtml = (e) =>
  `<button class="haken" data-haken="${esc(e.id)}" aria-pressed="${erledigt.has(e.id)}" aria-label="${verb(e)}: ${esc(e.titel)}">✓</button>`;

function eintragHtml(e) {
  const fertig = erledigt.has(e.id) ? "erledigt" : "";
  if (e.art === "essen") {
    return `<li class="lokal ${fertig}">
      <button class="oeffnen" data-oeffnen="${esc(e.id)}">
        <span class="titel">${esc(e.titel)}</span>
        <span class="unter">${esc(wo(e))}</span>
        ${e.empfehlung ? `<span class="empf"><b>Empfehlung:</b> ${esc(e.empfehlung)}</span>` : ""}
      </button>${hakenHtml(e)}</li>`;
  }
  return `<li class="kachel ${fertig}">
    <button class="oeffnen" data-oeffnen="${esc(e.id)}">${posterHtml(e)}
      <span class="titel">${esc(e.titel)}</span>
      <span class="unter">${esc([e.genre, e.jahr].filter(Boolean).join(", "))}</span>
    </button>${hakenHtml(e)}</li>`;
}

function render() {
  const art = artVonTab(zustand.tab), karte = zustand.tab === "karte";
  const vonArt = alle().filter((e) => e.art === art);
  const fertig = vonArt.filter((e) => erledigt.has(e.id)).length;
  const name = { film: "Filmen", serie: "Serien", essen: "Restaurants" }[art];
  $("#zaehler").innerHTML = `<b>${fertig}</b> von ${vonArt.length} ${name} ${art === "essen" ? "probiert" : "gesehen"}`;
  $("#balken").style.width = `${vonArt.length ? (fertig / vonArt.length) * 100 : 0}%`;
  zeigeHeute(art, karte);
  document.querySelectorAll(".reiter button").forEach((b) => {
    if (b.dataset.tab === zustand.tab) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });

  const feld = filterFeld(zustand.tab);
  const werte = [...new Set(vonArt.map((e) => e[feld]).filter(Boolean))].sort();
  $("#filter").innerHTML = werte.length > 1
    ? [`<button data-filter="" aria-pressed="${!zustand.filter}">Alle</button>`]
        .concat(werte.map((w) => `<button data-filter="${esc(w)}" aria-pressed="${w === zustand.filter}">${esc(w)}</button>`)).join("")
    : "";

  const treffer = sichtbar();
  const liste = $("#liste");
  liste.className = "liste" + (art === "essen" ? " essen" : "");
  liste.hidden = karte;
  liste.innerHTML = karte ? "" : treffer.map(eintragHtml).join("");
  $("#fuss").hidden = karte;
  $("#leer").hidden = treffer.length > 0;
  $("#leer").textContent = zustand.suche ? `Nichts gefunden für „${zustand.suche}“. Probier einen anderen Suchbegriff.` : "Hier ist noch nichts.";
  $("#karte").hidden = !karte;
  if (karte) zeigeKarte(treffer);
  else ladePoster(treffer);
}

// Vorschlag „Heute Abend?“: pro Tag und Kategorie fest, „Anderer Vorschlag“ geht weiter
const heuteVersatz = {};
function heuteVorschlag(art) {
  const offen = alle().filter((e) => e.art === art && !erledigt.has(e.id)).sort((a, b) => a.id.localeCompare(b.id));
  if (!offen.length) return null;
  const tag = new Date().toLocaleDateString("de-DE") + art;
  const start = [...tag].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  return offen[(start + (heuteVersatz[art] || 0)) % offen.length];
}
function zeigeHeute(art, karte) {
  const e = !karte && !zustand.suche && !zustand.filter && heuteVorschlag(art);
  const box = $("#heute");
  box.hidden = !e;
  if (!e) return;
  const essen = art === "essen";
  box.className = "heute" + (essen ? " essen" : "");
  box.innerHTML = `
    ${essen ? "" : `<button class="heute-poster" data-oeffnen="${esc(e.id)}" tabindex="-1" aria-hidden="true">${posterHtml(e)}</button>`}
    <div class="heute-text">
      <p class="heute-frage" id="heute-frage">${essen ? "Heute essen?" : "Heute Abend?"}</p>
      <h2>${esc(e.titel)}</h2>
      <p class="heute-info">${esc(essen ? wo(e) : [e.genre, e.jahr].filter(Boolean).join(", "))}</p>
      ${e.minuten ? `<p class="heute-info">${dauer(e.minuten)}</p>` : ""}
      ${essen && e.empfehlung ? `<p class="heute-empf"><b>Bestell:</b> ${esc(e.empfehlung)}</p>` : ""}
    </div>
    <div class="heute-knoepfe">
      <button class="knopf gold" data-oeffnen="${esc(e.id)}">Ansehen</button>
      <button class="knopf leise" data-anderer="${art}">Was anderes</button>
    </div>`;
}

// Karte (Leaflet + OpenStreetMap)
const kachelnLayer = () => L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
});
const pin = (e, radius) => L.circleMarker([e.lat, e.lng], {
  radius, weight: 2, color: "#17142E", fillColor: erledigt.has(e.id) ? "#6f6a8c" : "#E8B65A", fillOpacity: 1,
});
let karteObj, punkte;
function zeigeKarte(treffer) {
  if (!window.L) { $("#karte").textContent = "Die Karte konnte nicht geladen werden. Prüfe deine Internetverbindung."; return; }
  if (!karteObj) {
    karteObj = L.map("karte").setView([52.52, 13.405], 12);
    kachelnLayer().addTo(karteObj);
    punkte = L.layerGroup().addTo(karteObj);
  }
  karteObj.invalidateSize();
  punkte.clearLayers();
  const mitOrt = treffer.filter((e) => e.lat && e.lng);
  mitOrt.forEach((e) => pin(e, 10)
    .bindPopup(`<span class="titel">${esc(e.titel)}</span>${esc(wo(e))}${e.empfehlung ? `<br><b>Empfehlung:</b> ${esc(e.empfehlung)}` : ""}<br><button data-oeffnen="${esc(e.id)}">Ansehen</button>`)
    .addTo(punkte));
  if (mitOrt.length) karteObj.fitBounds(mitOrt.map((e) => [e.lat, e.lng]), { padding: [30, 30], maxZoom: 15 });
}

// Fehlende Poster einmalig über Wikipedia suchen und merken (nacheinander, um Wikipedia nicht zu überlasten).
let posterLaeuft = false;
async function ladePoster(treffer) {
  if (posterLaeuft) return;
  posterLaeuft = true;
  for (const e of treffer.filter((e) => e.art !== "essen" && !e.bild && !(e.id in poster))) {
    const q = `${e.titel} ${e.jahr || ""} ${e.art === "serie" ? "TV series" : "film"}`;
    try {
      const r = await fetch(`https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=1&gsrsearch=${encodeURIComponent(q)}&prop=pageimages&piprop=thumbnail&pithumbsize=300&pilicense=any`);
      if (!r.ok) break; // z. B. Rate-Limit: später nochmal versuchen
      const seite = Object.values((await r.json()).query?.pages || {})[0];
      poster[e.id] = seite?.thumbnail?.source || "";
      speichere("kl-poster", poster);
      if (poster[e.id]) document.querySelectorAll(`[data-oeffnen="${CSS.escape(e.id)}"] .poster`).forEach((p) => (p.outerHTML = posterHtml(e)));
    } catch { break; }
  }
  posterLaeuft = false;
}

// Detailseite
let detailKarte;
function hakenKnopfText(e) {
  return erledigt.has(e.id) ? `✓ ${verb(e)}` : `Als ${verb(e).toLowerCase()} markieren`;
}
function faktenHtml(e) {
  const zeilen = [["Regie", e.regie], ["Idee", e.idee], ["Länge", dauer(e.minuten)], ["Staffeln", e.staffeln], ["Folgen", e.folgen], ["Mit", e.besetzung]].filter(([, v]) => v);
  return zeilen.length ? `<dl class="fakten">${zeilen.map(([k, v]) => `<div${k === "Mit" ? ' class="breit"' : ""}><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : "";
}
function oeffne(id) {
  const e = finde(id);
  if (!e) return;
  const essen = e.art === "essen", src = bildVon(e);
  const marken = [ARTEN[e.art], e.genre, e.jahr, e.kueche, e.bezirk].filter(Boolean).map((m) => `<span class="marke">${esc(m)}</span>`).join("");
  const kopf = `<div><div class="marken">${marken}</div><h2 id="detail-titel">${esc(e.titel)}</h2></div>`;
  $("#detail-inhalt").innerHTML = `
    ${essen && e.lat ? `<div id="detail-karte" class="detail-karte"></div>` : ""}
    ${essen
      ? `<div class="held ohne-bild">${kopf}</div>`
      : `<div class="held">${src ? `<img class="held-unschaerfe" src="${esc(src)}" alt="" referrerpolicy="no-referrer">` : ""}${posterHtml(e)}${kopf}</div>`}
    <div class="detail-koerper">
      ${e.empfehlung ? `<div class="empfehlung"><p class="empfehlung-titel">Meine Empfehlung</p><p>${esc(e.empfehlung)}</p></div>` : ""}
      ${e.notiz ? `<p class="notiz">${esc(e.notiz)}</p>` : ""}
      ${faktenHtml(e)}
      ${e.info ? `<p class="info">${esc(e.info)}</p>` : ""}
      ${e.adresse ? `<p class="adresse">📍 ${esc(e.adresse)}, ${esc(e.bezirk || "Berlin")}</p>` : ""}
      <div class="aktionen">
        <button class="knopf" data-haken="${esc(e.id)}" aria-pressed="${erledigt.has(e.id)}">${hakenKnopfText(e)}</button>
        <a class="knopf gold" href="${esc(link(e))}" target="_blank" rel="noopener">${essen ? "In Maps öffnen" : "Wo streamen?"}</a>
        ${essen ? "" : `<a class="knopf" href="${esc(trailerLink(e))}" target="_blank" rel="noopener">▶ Trailer</a>`}
        ${e.wiki ? `<a class="knopf leise" href="${esc(e.wiki)}" target="_blank" rel="noopener">Wikipedia</a>` : ""}
        <button class="knopf leise" data-teilen>Link teilen</button>
      </div>
      ${e.info && e.wiki ? `<p class="quelle">Beschreibung: Wikipedia, CC BY-SA 4.0</p>` : ""}
    </div>`;
  document.title = `${e.titel} – Kräuter Liste`;
  const d = $("#detail-dialog");
  if (!d.open) d.showModal();
  d.querySelector(".detail-text").scrollTop = 0;
  if (detailKarte) { detailKarte.remove(); detailKarte = null; }
  if (essen && e.lat && window.L) {
    detailKarte = L.map("detail-karte", { scrollWheelZoom: false, zoomControl: false }).setView([e.lat, e.lng], 15);
    kachelnLayer().addTo(detailKarte);
    pin(e, 11).addTo(detailKarte);
  }
}

// Jede Detailseite hat eine eigene Adresse (#slug): Zurück-Taste schließt sie, Links lassen sich teilen.
let ausApp = false; // true = per Klick geöffnet, dann führt Schließen per history.back() zurück
function zeige(id) {
  const e = finde(id);
  if (!e) return;
  ausApp = true;
  location.hash = slug(e); // löst "hashchange" → route() aus
}
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  const e = h && alle().find((x) => slug(x) === h);
  if (e) oeffne(e.id);
  else if ($("#detail-dialog").open) $("#detail-dialog").close();
}
window.addEventListener("hashchange", route);
$("#detail-dialog").addEventListener("close", () => {
  if (detailKarte) { detailKarte.remove(); detailKarte = null; }
  document.title = "Kräuter Liste";
  if (location.hash) {
    if (ausApp) history.back();
    else history.replaceState(null, "", location.pathname + location.search); // per geteiltem Link gekommen: in der App bleiben
  }
  ausApp = false;
});

// Zufall: nur offene Einträge der aktuellen Kategorie
let zuletzt;
function wuerfeln() {
  const offen = sichtbar().filter((e) => !erledigt.has(e.id));
  if (!offen.length) {
    zuletzt = null;
    $("#zufall-bild").innerHTML = "";
    $("#zufall-art").textContent = "Alles erledigt";
    $("#zufall-titel").textContent = "Nichts mehr offen";
    $("#zufall-info").textContent = "Wähle eine andere Kategorie.";
  } else {
    const pool = offen.length > 1 ? offen.filter((e) => e.id !== zuletzt?.id) : offen;
    const e = (zuletzt = pool[Math.floor(Math.random() * pool.length)]);
    $("#zufall-bild").innerHTML = e.art === "essen" || !bildVon(e) ? "" : posterHtml(e);
    $("#zufall-art").textContent = e.art === "essen" ? "Heute isst du" : "Heute schaust du";
    $("#zufall-titel").textContent = e.titel;
    $("#zufall-info").textContent = e.art === "essen"
      ? (e.empfehlung ? `Bestell: ${e.empfehlung}` : wo(e))
      : [e.genre, e.jahr].filter(Boolean).join(", ");
  }
  $("#zufall-details").hidden = !zuletzt;
  const d = $("#zufall-dialog");
  if (!d.open) d.showModal();
}

// Export: komplette data.js zum Hochladen auf GitHub
function exportiere() {
  const felder = ["art", "titel", "jahr", "genre", "bezirk", "kueche", "notiz", "adresse", "empfehlung", "info", "wiki", "bild", "lat", "lng", "regie", "idee", "besetzung", "minuten", "staffeln", "folgen", "erledigt"];
  const zeilen = alle().map((e) => ({ ...e, erledigt: erledigt.has(e.id) || undefined })).map((e) => "  { " + felder.filter((f) => e[f] !== undefined && e[f] !== "").map((f) => `${f}: ${JSON.stringify(e[f])}`).join(", ") + " },");
  const text = "// Die Kräuter Liste. Neue Einträge einfach nach demselben Muster ergänzen.\n// art: \"film\" | \"serie\" | \"essen\". bild, lat und lng sind optional (Poster werden sonst automatisch gesucht).\n// info/wiki: Beschreibung aus der deutschen Wikipedia (CC BY-SA 4.0). empfehlung: deine Empfehlung (Restaurants).\n// regie/idee/besetzung/minuten/staffeln/folgen: Fakten für die Detailseite (Quelle: Wikipedia/Wikidata).\n// erledigt: true = schon gesehen/gegessen (gilt auf allen Geräten).\nwindow.KRAEUTER = [\n" + zeilen.join("\n") + "\n];\n";
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([text], { type: "text/javascript" })), download: "data.js" });
  a.click();
  URL.revokeObjectURL(a.href);
}

// Ereignisse
document.querySelector(".reiter").addEventListener("click", (ev) => {
  const b = ev.target.closest("button[data-tab]");
  if (!b) return;
  Object.assign(zustand, { tab: b.dataset.tab, filter: null });
  render();
  scrollTo(0, 0);
});
$("#filter").addEventListener("click", (ev) => {
  const b = ev.target.closest("button");
  if (b) { zustand.filter = b.dataset.filter || null; render(); }
});
$("#suche").addEventListener("input", (ev) => { zustand.suche = ev.target.value.trim(); render(); });

// Ein Klick-Handler für Liste, Karte und Detailseite
document.addEventListener("click", async (ev) => {
  const anderer = ev.target.closest("[data-anderer]");
  if (anderer) { heuteVersatz[anderer.dataset.anderer] = (heuteVersatz[anderer.dataset.anderer] || 0) + 1; return render(); }

  const auf = ev.target.closest("[data-oeffnen]");
  if (auf) return zeige(auf.dataset.oeffnen);

  const haken = ev.target.closest("[data-haken]");
  if (haken) {
    const e = finde(haken.dataset.haken);
    erledigt.setze(e.id, !erledigt.has(e.id));
    render();
    if (haken.closest("#detail-inhalt")) {
      haken.setAttribute("aria-pressed", erledigt.has(e.id));
      haken.textContent = hakenKnopfText(e);
    }
    return;
  }

  const teilen = ev.target.closest("[data-teilen]");
  if (teilen) {
    const titel = $("#detail-titel").textContent;
    if (navigator.share) {
      try { await navigator.share({ title: titel, url: location.href }); } catch {} // abgebrochen: nichts tun
    } else {
      try { await navigator.clipboard.writeText(location.href); teilen.textContent = "Link kopiert"; }
      catch { teilen.textContent = "Kopieren ging nicht, nimm den Link aus der Adresszeile"; }
    }
  }
});

$("#detail-zu").addEventListener("click", () => $("#detail-dialog").close());
$("#zufall-details").addEventListener("click", () => { $("#zufall-dialog").close(); zeige(zuletzt.id); });
$("#zufall-knopf").addEventListener("click", wuerfeln);
$("#zufall-nochmal").addEventListener("click", wuerfeln);
$("#zufall-zu").addEventListener("click", () => $("#zufall-dialog").close());
$("#export-knopf").addEventListener("click", exportiere);

// Klick auf den dunklen Bereich neben einem Fenster schließt es (Druck und Loslassen beide daneben, damit Ziehen aus einem Feld nichts schließt)
for (const d of document.querySelectorAll("dialog:not(.tour)")) {
  let start = null;
  d.addEventListener("pointerdown", (ev) => { start = ev.target; });
  d.addEventListener("click", (ev) => { if (ev.target === d && start === d) d.close(); });
}

// Einführung beim ersten Besuch
const tourSchritte = [
  [null, "Willkommen!", "Hier stehen alle Filme, Serien und Restaurants aus der Kräuter Liste. Ich zeig dir kurz, wie alles funktioniert."],
  [".reiter", "Kategorien", "Unten wechselst du zwischen Filmen, Serien, Essen und der Karte mit allen Restaurants."],
  ["#liste > li", "Antippen für mehr", "Tipp auf ein Poster oder Restaurant. Dann öffnet sich eine eigene Seite mit Infos, Empfehlung, Streaming- oder Maps-Link und Link zum Teilen."],
  ["#liste .haken", "Abhaken", "Schon gesehen oder gegessen? Tipp auf den Haken. Abgehakte bleiben sichtbar und rutschen ans Ende."],
  ["#zufall-knopf", "Zufall", "Keine Idee? Der Würfel sucht etwas aus, das du noch nicht abgehakt hast."],
  [".suche", "Suchen", "Such nach Titel, Genre, Bezirk oder Küche. Darunter kannst du nach Genre oder Bezirk filtern."],
];
let tourIndex = 0;
function tourZeige() {
  const [sel, titel, text] = tourSchritte[tourIndex];
  const ziel = sel && $(sel);
  $("#tour-schritt").textContent = `${tourIndex + 1} von ${tourSchritte.length}`;
  $("#tour-titel").textContent = titel;
  $("#tour-text").textContent = text;
  $("#tour-weiter").textContent = tourIndex === tourSchritte.length - 1 ? "Los geht’s" : "Weiter";
  const loch = $("#tour-loch"), karte = $("#tour-karte");
  loch.classList.toggle("ohne", !ziel);
  karte.style.top = karte.style.bottom = "";
  if (!ziel) { karte.style.top = "50%"; karte.style.transform = "translateY(-50%)"; return; }
  karte.style.transform = "";
  ziel.scrollIntoView({ block: "center" });
  let r = ziel.getBoundingClientRect();
  const platz = karte.offsetHeight + 24;
  // Passt die Karte weder darunter noch darüber (großes Poster am Handy): Ziel nach unten schieben, Karte oben
  if (r.bottom + platz > innerHeight && r.top < platz) { scrollBy(0, r.top - platz); r = ziel.getBoundingClientRect(); }
  Object.assign(loch.style, { top: `${r.top - 6}px`, left: `${r.left - 6}px`, width: `${r.width + 12}px`, height: `${r.height + 12}px` });
  // Karte unter das Ziel, sonst darüber
  if (r.bottom + platz < innerHeight) karte.style.top = `${r.bottom + 18}px`;
  else karte.style.top = `${Math.max(12, r.top - platz + 6)}px`;
}
function starteTour() {
  zustand.tab = "film"; zustand.suche = ""; zustand.filter = null; $("#suche").value = ""; render();
  tourIndex = 0;
  $("#tour-dialog").showModal();
  tourZeige();
}
$("#tour-weiter").addEventListener("click", () => {
  if (++tourIndex < tourSchritte.length) tourZeige(); else $("#tour-dialog").close();
});
$("#tour-weg").addEventListener("click", () => $("#tour-dialog").close());
$("#tour-dialog").addEventListener("close", () => { speichere("kl-tour", true); scrollTo(0, 0); });
$("#tour-knopf").addEventListener("click", starteTour);
addEventListener("resize", () => { if ($("#tour-dialog").open) tourZeige(); });

render();
route(); // geteilter Link: direkt den Eintrag öffnen
if (!lade("kl-tour", false) && !$("#detail-dialog").open) starteTour();
