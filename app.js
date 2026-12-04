const $ = (s) => document.querySelector(s);
const lade = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const speichere = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const idVon = (e) => e.art + ":" + e.titel.trim().toLowerCase();
const ARTEN = { film: "Film", serie: "Serie", essen: "Restaurant" };

const basis = window.KRAEUTER.map((e) => ({ ...e, id: idVon(e) }));
const basisIds = new Set(basis.map((e) => e.id));
// Eigene Einträge, die inzwischen in data.js stehen (nach Export + Upload), fallen weg.
let eigene = lade("kl-eigene", []).filter((e) => !basisIds.has(e.id));
speichere("kl-eigene", eigene);
// Abgehakt: "erledigt: true" in data.js gilt für alle Geräte, lokale Klicks überschreiben das.
const status = lade("kl-status", {});
const ausDatei = new Set(basis.filter((e) => e.erledigt).map((e) => e.id));
const erledigt = {
  has: (id) => (id in status ? status[id] : ausDatei.has(id)),
  setze: (id, wert) => { status[id] = wert; speichere("kl-status", status); },
};
const poster = lade("kl-poster", {});
const zustand = { tab: "alle", suche: "", filter: null, ansicht: "liste" };

const alle = () => basis.concat(eigene.map((e) => ({ ...e, eigen: true })));
const filterFeld = (tab) => (tab === "essen" ? "bezirk" : tab === "alle" ? null : "genre");

function sichtbar() {
  const q = zustand.suche.toLowerCase();
  const feld = filterFeld(zustand.tab);
  return alle()
    .filter((e) => zustand.tab === "alle" || e.art === zustand.tab)
    .filter((e) => !zustand.filter || e[feld] === zustand.filter)
    .filter((e) => !q || [e.titel, e.genre, e.bezirk, e.kueche, e.notiz, e.adresse, e.empfehlung, e.info].join(" ").toLowerCase().includes(q))
    .sort((a, b) => erledigt.has(a.id) - erledigt.has(b.id));
}

const mapsLink = (e) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([e.titel, e.adresse, "Berlin"].filter(Boolean).join(", "));
const streamLink = (e) => "https://www.justwatch.com/de/Suche?q=" + encodeURIComponent(e.titel);
const link = (e) => (e.art === "essen" ? mapsLink(e) : streamLink(e));

function posterHtml(e) {
  const src = e.bild || poster[e.id];
  return src
    ? `<img class="poster" src="${esc(src)}" alt="" loading="lazy" referrerpolicy="no-referrer">`
    : `<div class="poster" aria-hidden="true">${esc(e.titel)}</div>`;
}

function eintragHtml(e) {
  const fertig = erledigt.has(e.id);
  const marken = [e.art === "essen" ? e.bezirk : null, e.kueche, e.genre, e.jahr, zustand.tab === "alle" ? ARTEN[e.art] : null]
    .filter(Boolean).map((m) => `<span class="marke">${esc(m)}</span>`).join("");
  return `<li class="eintrag ${e.art === "essen" ? "essen" : ""} ${fertig ? "erledigt" : ""}">
    ${e.art === "essen" ? "" : `<button class="poster-knopf" data-oeffnen="${esc(e.id)}" tabindex="-1" aria-hidden="true">${posterHtml(e)}</button>`}
    <div>
      <h3><button class="oeffnen" data-oeffnen="${esc(e.id)}">${esc(e.titel)}</button></h3>
      <div class="marken">${marken}</div>
      ${e.empfehlung ? `<p class="karten-empfehlung"><b>Empfehlung:</b> ${esc(e.empfehlung)}</p>` : ""}
      ${e.notiz ? `<p class="notiz">${esc(e.notiz)}</p>` : ""}
      ${e.adresse ? `<p class="adresse">${esc(e.adresse)}</p>` : ""}
      <div class="aktionen">
        <label class="abhaken"><input type="checkbox" data-id="${esc(e.id)}" ${fertig ? "checked" : ""}> ${e.art === "essen" ? "Gegessen" : "Gesehen"}</label>
        <a href="${esc(link(e))}" target="_blank" rel="noopener">${e.art === "essen" ? "📍 In Maps öffnen" : "Wo streamen?"}</a>
        ${e.eigen ? `<span class="eigen">Von dir</span> <button class="loeschen" data-loeschen="${esc(e.id)}">Löschen</button>` : ""}
      </div>
    </div>
  </li>`;
}

function render() {
  const liste = alle();
  const offen = liste.filter((e) => !erledigt.has(e.id)).length;
  $("#zaehler").textContent = `Noch ${offen} von ${liste.length} offen`;

  document.querySelectorAll(".reiter button").forEach((b) => {
    const t = b.dataset.tab;
    b.setAttribute("aria-selected", t === zustand.tab);
    const n = liste.filter((e) => (t === "alle" || e.art === t) && !erledigt.has(e.id)).length;
    b.innerHTML = `${b.textContent.replace(/\s*\d+$/, "")} <small>${n}</small>`;
  });

  const feld = filterFeld(zustand.tab);
  const werte = feld ? [...new Set(liste.filter((e) => e.art === zustand.tab).map((e) => e[feld]).filter(Boolean))].sort() : [];
  $("#filter").innerHTML = werte.length
    ? [`<button data-filter="" aria-pressed="${!zustand.filter}">Alle</button>`]
        .concat(werte.map((w) => `<button data-filter="${esc(w)}" aria-pressed="${w === zustand.filter}">${esc(w)}</button>`)).join("")
    : "";

  $("#ansicht").hidden = zustand.tab !== "essen";
  const karte = zustand.tab === "essen" && zustand.ansicht === "karte";
  document.querySelectorAll("#ansicht button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.ansicht === zustand.ansicht));

  const treffer = sichtbar();
  $("#liste").hidden = karte;
  $("#liste").innerHTML = treffer.map(eintragHtml).join("");
  $("#leer").hidden = treffer.length > 0;
  $("#leer").textContent = zustand.suche ? `Nichts gefunden für „${zustand.suche}“. Probier einen anderen Suchbegriff.` : "Hier ist noch nichts. Füge mit „+ Neu“ etwas hinzu.";
  $("#karte").hidden = !karte;
  if (karte) zeigeKarte(treffer);
  ladePoster(treffer);
}

// Karte (Leaflet + OpenStreetMap)
let karteObj, punkte;
function zeigeKarte(treffer) {
  if (!window.L) { $("#karte").textContent = "Die Karte konnte nicht geladen werden. Prüfe deine Internetverbindung."; return; }
  if (!karteObj) {
    karteObj = L.map("karte").setView([52.52, 13.405], 12);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(karteObj);
    punkte = L.layerGroup().addTo(karteObj);
  }
  karteObj.invalidateSize();
  punkte.clearLayers();
  const farbe = getComputedStyle(document.documentElement).getPropertyValue("--bluete").trim();
  const mitOrt = treffer.filter((e) => e.lat && e.lng);
  mitOrt.forEach((e) => {
    const fertig = erledigt.has(e.id);
    L.circleMarker([e.lat, e.lng], { radius: 9, weight: 2, color: "#fff", fillColor: fertig ? "#8a9a90" : farbe, fillOpacity: 1 })
      .bindPopup(`<b>${esc(e.titel)}</b><br>${esc([e.kueche, e.bezirk].filter(Boolean).join(", "))}${e.notiz ? "<br>" + esc(e.notiz) : ""}<br><a href="${esc(mapsLink(e))}" target="_blank" rel="noopener">In Maps öffnen</a>`)
      .addTo(punkte);
  });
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
      if (poster[e.id]) document.querySelectorAll(`input[data-id="${CSS.escape(e.id)}"]`).forEach((i) => {
        i.closest(".eintrag").querySelector(".poster").outerHTML = posterHtml(e);
      });
    } catch { break; }
  }
  posterLaeuft = false;
}

// Detailansicht
let detailKarte;
function oeffne(id) {
  const e = alle().find((x) => x.id === id);
  if (!e) return;
  const essen = e.art === "essen", fertig = erledigt.has(e.id);
  const marken = [ARTEN[e.art], e.bezirk, e.kueche, e.genre, e.jahr].filter(Boolean).map((m) => `<span class="marke">${esc(m)}</span>`).join("");
  $("#detail-inhalt").innerHTML = `
    ${essen ? "" : `<div class="detail-poster">${posterHtml(e)}</div>`}
    <div class="detail-kopf">
      <div class="marken">${marken}</div>
      <h2 id="detail-titel">${esc(e.titel)}</h2>
    </div>
    ${e.empfehlung ? `<div class="empfehlung"><p class="empfehlung-titel">Meine Empfehlung</p><p>${esc(e.empfehlung)}</p></div>` : ""}
    ${e.notiz ? `<p class="notiz">${esc(e.notiz)}</p>` : ""}
    ${e.info ? `<p class="info">${esc(e.info)}</p>` : ""}
    ${e.adresse ? `<p class="adresse">${esc(e.adresse)}, ${esc(e.bezirk || "Berlin")}</p>` : ""}
    ${essen && e.lat ? `<div id="detail-karte" class="detail-karte"></div>` : ""}
    <div class="aktionen">
      <label class="abhaken"><input type="checkbox" data-id="${esc(e.id)}" ${fertig ? "checked" : ""}> ${essen ? "Gegessen" : "Gesehen"}</label>
      <a href="${esc(link(e))}" target="_blank" rel="noopener">${essen ? "📍 In Maps öffnen" : "Wo streamen?"}</a>
      ${e.wiki ? `<a href="${esc(e.wiki)}" target="_blank" rel="noopener">Mehr auf Wikipedia</a>` : ""}
    </div>
    ${e.info && e.wiki ? `<p class="quelle">Beschreibung: Wikipedia, CC BY-SA 4.0</p>` : ""}`;
  const d = $("#detail-dialog");
  if (!d.open) d.showModal();
  d.querySelector(".detail-text").scrollTop = 0;
  if (detailKarte) { detailKarte.remove(); detailKarte = null; }
  if (essen && e.lat && window.L) {
    detailKarte = L.map("detail-karte", { scrollWheelZoom: false }).setView([e.lat, e.lng], 15);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(detailKarte);
    L.circleMarker([e.lat, e.lng], { radius: 10, weight: 2, color: "#fff", fillColor: getComputedStyle(document.documentElement).getPropertyValue("--bluete").trim(), fillOpacity: 1 }).addTo(detailKarte);
  }
}

// Zufall
let zuletzt;
function wuerfeln() {
  const offen = sichtbar().filter((e) => !erledigt.has(e.id));
  const d = $("#zufall-dialog");
  if (!offen.length) {
    $("#zufall-art").textContent = "Alles erledigt";
    $("#zufall-titel").textContent = "Nichts mehr offen";
    $("#zufall-info").textContent = "Wähle eine andere Kategorie oder füge etwas Neues hinzu.";
    $("#zufall-link").hidden = true;
    $("#zufall-details").hidden = true;
  } else {
    const pool = offen.length > 1 ? offen.filter((e) => e !== zuletzt) : offen;
    const e = (zuletzt = pool[Math.floor(Math.random() * pool.length)]);
    $("#zufall-art").textContent = e.art === "essen" ? "Heute isst du" : "Heute schaust du";
    $("#zufall-titel").textContent = e.titel;
    $("#zufall-info").textContent = [e.genre, e.jahr, e.kueche, e.bezirk, e.notiz].filter(Boolean).join(", ");
    $("#zufall-details").hidden = false;
    const a = $("#zufall-link");
    a.hidden = false;
    a.href = link(e);
    a.textContent = e.art === "essen" ? "📍 In Maps öffnen" : "Wo streamen?";
  }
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
  if (alle().some((x) => x.id === e.id)) { alert(`„${e.titel}“ steht schon auf der Liste.`); return; }
  eigene.push(e);
  speichere("kl-eigene", eigene);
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
  const text = "// Die Kräuter Liste. Neue Einträge einfach nach demselben Muster ergänzen.\n// art: \"film\" | \"serie\" | \"essen\". bild, lat und lng sind optional (Poster werden sonst automatisch gesucht).\n// erledigt: true = schon gesehen/gegessen (gilt auf allen Geräten).\nwindow.KRAEUTER = [\n" + zeilen.join("\n") + "\n];\n";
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
});
$("#filter").addEventListener("click", (ev) => {
  const b = ev.target.closest("button");
  if (b) { zustand.filter = b.dataset.filter || null; render(); }
});
$("#ansicht").addEventListener("click", (ev) => {
  const b = ev.target.closest("button");
  if (b) { zustand.ansicht = b.dataset.ansicht; render(); }
});
$("#suche").addEventListener("input", (ev) => { zustand.suche = ev.target.value.trim(); render(); });
$("#liste").addEventListener("change", (ev) => {
  const id = ev.target.dataset.id;
  if (!id) return;
  erledigt.setze(id, ev.target.checked);
  render();
});
$("#liste").addEventListener("click", (ev) => {
  const auf = ev.target.closest("[data-oeffnen]");
  if (auf) return oeffne(auf.dataset.oeffnen);
  const id = ev.target.dataset.loeschen;
  if (!id || !confirm("Diesen Eintrag löschen?")) return;
  eigene = eigene.filter((e) => e.id !== id);
  speichere("kl-eigene", eigene);
  render();
});
$("#detail-inhalt").addEventListener("change", (ev) => {
  const id = ev.target.dataset.id;
  if (!id) return;
  erledigt.setze(id, ev.target.checked);
  render();
});
$("#detail-zu").addEventListener("click", () => $("#detail-dialog").close());
$("#zufall-details").addEventListener("click", () => { $("#zufall-dialog").close(); oeffne(zuletzt.id); });
$("#zufall-knopf").addEventListener("click", wuerfeln);
$("#zufall-nochmal").addEventListener("click", wuerfeln);
$("#zufall-zu").addEventListener("click", () => $("#zufall-dialog").close());
$("#neu-knopf").addEventListener("click", () => {
  const f = $("#neu-form");
  f.reset();
  if (zustand.tab !== "alle") $("#neu-art").value = zustand.tab;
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
