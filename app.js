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
const basisIds = new Set(basis.map((e) => e.id));
// Eigene Einträge, die inzwischen in data.js stehen (nach Export + Upload), fallen weg.
let eigene = lade("kl-eigene", []).filter((e) => !basisIds.has(e.id));
speichere("kl-eigene", eigene);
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

const alle = () => basis.concat(eigene.map((e) => ({ ...e, eigen: true })));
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
  const offen = vonArt.filter((e) => !erledigt.has(e.id)).length;
  const name = { film: "Filmen", serie: "Serien", essen: "Restaurants" }[art];
  $("#zaehler").innerHTML = `<b>${offen}</b> von ${vonArt.length} ${name} noch offen`;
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
  $("#leer").textContent = zustand.suche ? `Nichts gefunden für „${zustand.suche}“. Probier einen anderen Suchbegriff.` : "Hier ist noch nichts. Füge mit „+“ oben rechts etwas hinzu.";
  $("#karte").hidden = !karte;
  if (karte) zeigeKarte(treffer);
  else ladePoster(treffer);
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
      if (poster[e.id]) document.querySelectorAll(`#liste [data-oeffnen="${CSS.escape(e.id)}"] .poster`).forEach((p) => (p.outerHTML = posterHtml(e)));
    } catch { break; }
  }
  posterLaeuft = false;
}

// Detailseite
let detailKarte;
function hakenKnopfText(e) {
  return erledigt.has(e.id) ? `✓ ${verb(e)}` : `Als ${verb(e).toLowerCase()} markieren`;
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
      ${e.info ? `<p class="info">${esc(e.info)}</p>` : ""}
      ${e.adresse ? `<p class="adresse">📍 ${esc(e.adresse)}, ${esc(e.bezirk || "Berlin")}</p>` : ""}
      <div class="aktionen">
        <button class="knopf" data-haken="${esc(e.id)}" aria-pressed="${erledigt.has(e.id)}">${hakenKnopfText(e)}</button>
        <a class="knopf gold" href="${esc(link(e))}" target="_blank" rel="noopener">${essen ? "In Maps öffnen" : "Wo streamen?"}</a>
        ${e.wiki ? `<a class="knopf leise" href="${esc(e.wiki)}" target="_blank" rel="noopener">Wikipedia</a>` : ""}
        <button class="knopf leise" data-teilen>Link teilen</button>
      </div>
      ${e.info && e.wiki ? `<p class="quelle">Beschreibung: Wikipedia, CC BY-SA 4.0</p>` : ""}
      ${e.eigen ? `<button class="loeschen" data-loeschen="${esc(e.id)}">Diesen Eintrag löschen</button>` : ""}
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
    $("#zufall-info").textContent = "Wähle eine andere Kategorie oder füge etwas Neues hinzu.";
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

// Neuer Eintrag
function neuArtWechsel() {
  const art = $("#neu-art").value;
  document.querySelectorAll("#neu-form [data-fuer]").forEach((el) => (el.hidden = !el.dataset.fuer.split(" ").includes(art)));
}
async function speichereNeu(daten) {
  const e = { art: daten.art, titel: daten.titel.trim() };
  for (const k of daten.art === "essen" ? ["bezirk", "kueche", "adresse", "empfehlung", "notiz"] : ["genre", "notiz"]) if (daten[k]?.trim()) e[k] = daten[k].trim();
  if (daten.art !== "essen" && daten.jahr) e.jahr = Number(daten.jahr);
  e.id = idVon(e);
  if (alle().some((x) => x.id === e.id || slug(x) === slug(e))) { alert(`„${e.titel}“ steht schon auf der Liste.`); return; }
  eigene.push(e);
  speichere("kl-eigene", eigene);
  zustand.tab = e.art; zustand.filter = null;
  render();
  if (e.art === "essen") {
    // Ort für die Karte nachschlagen; ohne Treffer bleibt nur der Maps-Link.
    try {
      const r = await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" + encodeURIComponent([e.adresse || e.titel, e.bezirk, "Berlin"].filter(Boolean).join(", ")));
      const [ort] = await r.json();
      if (ort) { e.lat = +(+ort.lat).toFixed(5); e.lng = +(+ort.lon).toFixed(5); speichere("kl-eigene", eigene); render(); }
    } catch {}
  }
}

// Export: komplette data.js zum Hochladen auf GitHub
function exportiere() {
  const felder = ["art", "titel", "jahr", "genre", "bezirk", "kueche", "notiz", "adresse", "empfehlung", "info", "wiki", "bild", "lat", "lng", "erledigt"];
  const zeilen = alle().map((e) => ({ ...e, erledigt: erledigt.has(e.id) || undefined })).map((e) => "  { " + felder.filter((f) => e[f] !== undefined && e[f] !== "").map((f) => `${f}: ${JSON.stringify(e[f])}`).join(", ") + " },");
  const text = "// Die Kräuter Liste. Neue Einträge einfach nach demselben Muster ergänzen.\n// art: \"film\" | \"serie\" | \"essen\". bild, lat und lng sind optional (Poster werden sonst automatisch gesucht).\n// info/wiki: Beschreibung aus der deutschen Wikipedia (CC BY-SA 4.0). empfehlung: deine Empfehlung (Restaurants).\n// erledigt: true = schon gesehen/gegessen (gilt auf allen Geräten).\nwindow.KRAEUTER = [\n" + zeilen.join("\n") + "\n];\n";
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

  const weg = ev.target.closest("[data-loeschen]");
  if (weg && confirm("Diesen Eintrag löschen?")) {
    eigene = eigene.filter((e) => e.id !== weg.dataset.loeschen);
    speichere("kl-eigene", eigene);
    $("#detail-dialog").close();
    render();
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
$("#neu-knopf").addEventListener("click", () => {
  $("#neu-form").reset();
  $("#neu-art").value = artVonTab(zustand.tab);
  neuArtWechsel();
  $("#genres").innerHTML = [...new Set(alle().map((e) => e.genre).filter(Boolean))].map((g) => `<option value="${esc(g)}">`).join("");
  $("#bezirke").innerHTML = [...new Set(alle().map((e) => e.bezirk).filter(Boolean))].map((g) => `<option value="${esc(g)}">`).join("");
  $("#neu-dialog").returnValue = "";
  $("#neu-dialog").showModal();
});
$("#neu-art").addEventListener("change", neuArtWechsel);
$("#neu-dialog").addEventListener("close", () => {
  const daten = Object.fromEntries(new FormData($("#neu-form")));
  if ($("#neu-dialog").returnValue === "speichern" && daten.titel.trim()) speichereNeu(daten);
});
$("#export-knopf").addEventListener("click", exportiere);

render();
route(); // geteilter Link: direkt den Eintrag öffnen
