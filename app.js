const $ = (s) => document.querySelector(s);
const lade = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const speichere = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const idVon = (e) => e.art + ":" + e.titel.trim().toLowerCase();

// Sprache: Deutsch oder Englisch (Umschalter oben rechts)
let sprache = lade("kl-sprache", (navigator.language || "de").toLowerCase().startsWith("de") ? "de" : "en");
const TEXT = {
  de: {
    suchen: "Suchen", "suchen-ph": "Suchen …", filter: "Filter", kategorie: "Kategorie",
    fuss: "Abgehakt wird nur in diesem Browser gespeichert.", export: "Liste exportieren (data.js)", "tour-nochmal": "Einführung nochmal ansehen",
    zufall: "Zufällig etwas aussuchen", "tab-film": "Filme", "tab-serie": "Serien", "tab-essen": "Essen", "tab-karte": "Karte",
    zurueck: "‹ Zurück", ansehen: "Ansehen", nochmal: "Nochmal 🎲", schliessen: "Schließen", ueberspringen: "Überspringen",
    weiter: "Weiter", losgehts: "Los geht’s", alle: "Alle", leer: "Hier ist noch nichts.",
    nichtsGefunden: (q) => `Nichts gefunden für „${q}“. Probier einen anderen Suchbegriff.`,
    zaehler: (f, n, art) => `<b>${f}</b> von ${n} ${{ film: "Filmen", serie: "Serien", essen: "Restaurants" }[art]} ${art === "essen" ? "probiert" : "gesehen"}`,
    heuteFilm: "Heute Abend?", heuteEssen: "Heute essen?", bestell: "Bestell:", wasAnderes: "Was anderes", empfehlung: "Empfehlung:",
    karteFehler: "Die Karte konnte nicht geladen werden. Prüfe deine Internetverbindung.",
    gesehen: "Gesehen", gegessen: "Gegessen", markieren: (v) => `Als ${v.toLowerCase()} markieren`,
    regie: "Regie", idee: "Idee", laenge: "Länge", staffeln: "Staffeln", folgen: "Folgen", mit: "Mit",
    std: "Std.", min: "Min.", arten: { film: "Film", serie: "Serie", essen: "Restaurant" },
    meineEmpfehlung: "Meine Empfehlung", maps: "In Maps öffnen", streamen: "Wo streamen?", teilen: "Link teilen",
    kopiert: "Link kopiert", nichtKopiert: "Kopieren ging nicht, nimm den Link aus der Adresszeile", quelle: "Beschreibung: Wikipedia, CC BY-SA 4.0",
    allesErledigt: "Alles erledigt", nichtsOffen: "Nichts mehr offen", andereKategorie: "Wähle eine andere Kategorie.",
    heuteIsst: "Heute isst du", heuteSchaust: "Heute schaust du", schritt: (i, n) => `${i} von ${n}`,
    sprachKnopf: "EN", sprachLabel: "Switch to English",
    sortieren: "Sortieren", ausblenden: "Abgehakte ausblenden", neu: "Neu", deineBewertung: "Deine Bewertung",
    sortArten: { liste: "Wie in der Liste", neueste: "Neueste zuerst", aelteste: "Älteste zuerst", kuerzeste: "Kürzeste zuerst", bewertung: "Beste Bewertung", az: "A bis Z" },
    sterne: (n) => `${n} von 5 Sternen`,
    allesAbgehakt: "Hier ist alles abgehakt. Schalte „Abgehakte ausblenden“ aus, um es wieder zu sehen.",
    mitnehmen: "Haken auf anderes Gerät mitnehmen", mitnehmenKopiert: "Link kopiert. Öffne ihn auf dem anderen Gerät.",
    nichtsAbgehakt: "Du hast noch nichts abgehakt.",
    importTitel: "Haken übernehmen?", uebernehmen: "Übernehmen", abbrechen: "Abbrechen",
    importText: (h, b) => `${h} Haken${b ? ` und ${b} ${b === 1 ? "Bewertung" : "Bewertungen"}` : ""} von deinem anderen Gerät. Was du hier schon abgehakt hast, bleibt.`,
    tour: [
      ["Willkommen!", "Hier stehen alle Filme, Serien und Restaurants aus der Kräuter Liste. Ich zeig dir kurz, wie alles funktioniert."],
      ["Kategorien", "Unten wechselst du zwischen Filmen, Serien, Essen und der Karte mit allen Restaurants."],
      ["Antippen für mehr", "Tipp auf ein Poster oder Restaurant. Dann öffnet sich eine eigene Seite mit Infos, Empfehlung, Streaming- oder Maps-Link und Link zum Teilen."],
      ["Abhaken", "Schon gesehen oder gegessen? Tipp auf den Haken. Auf der Seite des Eintrags kannst du dann Sterne vergeben."],
      ["Zufall", "Keine Idee? Der Würfel sucht etwas aus, das du noch nicht abgehakt hast, passend zum gewählten Filter."],
      ["Suchen", "Such nach Titel, Genre, Bezirk oder Küche. Darunter kannst du filtern, sortieren und Abgehaktes ausblenden. Oben rechts stellst du die Sprache um."],
    ],
  },
  en: {
    suchen: "Search", "suchen-ph": "Search …", filter: "Filter", kategorie: "Category",
    fuss: "Your ticks are only saved in this browser.", export: "Export list (data.js)", "tour-nochmal": "Show the intro again",
    zufall: "Pick something at random", "tab-film": "Movies", "tab-serie": "Series", "tab-essen": "Food", "tab-karte": "Map",
    zurueck: "‹ Back", ansehen: "View", nochmal: "Again 🎲", schliessen: "Close", ueberspringen: "Skip",
    weiter: "Next", losgehts: "Let’s go", alle: "All", leer: "Nothing here yet.",
    nichtsGefunden: (q) => `Nothing found for “${q}”. Try a different search.`,
    zaehler: (f, n, art) => `<b>${f}</b> of ${n} ${{ film: "movies", serie: "series", essen: "restaurants" }[art]} ${art === "essen" ? "tried" : "watched"}`,
    heuteFilm: "Tonight?", heuteEssen: "Eat out today?", bestell: "Order:", wasAnderes: "Something else", empfehlung: "Recommended:",
    karteFehler: "The map couldn’t load. Check your internet connection.",
    gesehen: "Watched", gegessen: "Tried", markieren: (v) => `Mark as ${v.toLowerCase()}`,
    regie: "Director", idee: "Created by", laenge: "Runtime", staffeln: "Seasons", folgen: "Episodes", mit: "Starring",
    std: "h", min: "min", arten: { film: "Movie", serie: "Series", essen: "Restaurant" },
    meineEmpfehlung: "My recommendation", maps: "Open in Maps", streamen: "Where to stream?", teilen: "Share link",
    kopiert: "Link copied", nichtKopiert: "Couldn’t copy, take the link from the address bar", quelle: "Description: Wikipedia, CC BY-SA 4.0, translated by Google",
    allesErledigt: "All done", nichtsOffen: "Nothing left", andereKategorie: "Pick another category.",
    heuteIsst: "Today you’re eating at", heuteSchaust: "Tonight you’re watching", schritt: (i, n) => `${i} of ${n}`,
    sprachKnopf: "DE", sprachLabel: "Auf Deutsch umschalten",
    sortieren: "Sort", ausblenden: "Hide ticked", neu: "New", deineBewertung: "Your rating",
    sortArten: { liste: "List order", neueste: "Newest first", aelteste: "Oldest first", kuerzeste: "Shortest first", bewertung: "Top rated", az: "A to Z" },
    sterne: (n) => `${n} of 5 stars`,
    allesAbgehakt: "Everything here is ticked off. Turn off “Hide ticked” to see it again.",
    mitnehmen: "Take your ticks to another device", mitnehmenKopiert: "Link copied. Open it on your other device.",
    nichtsAbgehakt: "You haven’t ticked anything yet.",
    importTitel: "Import ticks?", uebernehmen: "Import", abbrechen: "Cancel",
    importText: (h, b) => `${h === 1 ? "1 tick" : `${h} ticks`}${b ? ` and ${b === 1 ? "1 rating" : `${b} ratings`}` : ""} from your other device. Anything you’ve already ticked here stays.`,
    tour: [
      ["Welcome!", "Here are all the movies, series and restaurants from the Kräuter Liste. Let me quickly show you how it works."],
      ["Categories", "At the bottom you switch between movies, series, food and the map with all restaurants."],
      ["Tap for more", "Tap a poster or restaurant to open its own page with info, recommendations, a streaming or Maps link and a link to share."],
      ["Tick it off", "Already watched or tried it? Tap the tick. Then you can give it stars on its page."],
      ["Random pick", "No idea what to do? The dice picks something you haven’t ticked off yet, matching the filter you chose."],
      ["Search", "Search by title, genre, district or cuisine. Below you can filter, sort and hide ticked items. Switch the language at the top right."],
    ],
  },
};
const t = (k) => TEXT[sprache][k];
// Genres und Küchen stehen in data.js auf Deutsch; auf Englisch nur die Anzeige übersetzen
const WOERTER_EN = {
  Krieg: "War", Sport: "Sports", Komödie: "Comedy", Krimi: "Crime", Biografie: "Biography", Romanze: "Romance",
  Bosnisch: "Bosnian", Japanisch: "Japanese", Chinesisch: "Chinese", Bäckerei: "Bakery", Vietnamesisch: "Vietnamese",
};
const w = (wort) => (sprache === "en" && WOERTER_EN[wort]) || wort;
// Auf Englisch werden deine deutschen Texte (info, notiz, empfehlung) mit Google Übersetzer übersetzt und im Browser gemerkt.
// shortcut: inoffizieller Gratis-Zugang von Google, kann gedrosselt werden; dann bleibt der Text deutsch.
const uebersetzt = lade("kl-uebersetzt", {});
const warteschlange = new Set();
let uebersetzerLaeuft = false, googleAus = false;
function uebersetze(text) {
  if (sprache !== "en" || !text) return text;
  if (uebersetzt[text]) return uebersetzt[text];
  if (!googleAus) { warteschlange.add(text); arbeiteAb(); }
  return text;
}
async function arbeiteAb() {
  if (uebersetzerLaeuft) return;
  uebersetzerLaeuft = true;
  await Promise.resolve(); // erst alle Texte dieses Bildaufbaus sammeln
  let neue = 0;
  for (const text of warteschlange) {
    warteschlange.delete(text);
    try {
      const r = await fetch("https://translate.googleapis.com/translate_a/single?client=gtx&sl=de&tl=en&dt=t&q=" + encodeURIComponent(text));
      if (!r.ok) throw new Error(r.status);
      const en = (await r.json())[0].map((satz) => satz[0]).join("").trim();
      if (en) { uebersetzt[text] = en; neue++; }
    } catch { googleAus = true; warteschlange.clear(); } // nicht erreichbar: für diesen Besuch deutsch lassen
  }
  uebersetzerLaeuft = false;
  if (!neue) return;
  speichere("kl-uebersetzt", uebersetzt);
  if (sprache !== "en") return;
  render();
  if (offenId) oeffne(offenId, true);
  if ($("#zufall-dialog").open) zeigeTicket();
}
const inSprache = (e, k) => (k === "wiki" ? (sprache === "en" && e.wiki_en) || e.wiki : uebersetze(e[k]));
function wendeSpracheAn() {
  document.documentElement.lang = sprache;
  document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => (el.placeholder = t(el.dataset.i18nPh)));
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
  $("#sprache-knopf").textContent = t("sprachKnopf");
  $("#sprache-knopf").setAttribute("aria-label", t("sprachLabel"));
  $("#sprache-knopf").lang = sprache === "de" ? "en" : "de";
}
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
const bewertung = lade("kl-bewertung", {}); // id → 1–5 Sterne
const sterneVon = (e) => (erledigt.has(e.id) && bewertung[e.id]) || 0;
const istNeu = (e) => !!e.neu && Date.now() - new Date(e.neu) < 14 * 864e5; // „Neu“ 14 Tage lang
const zustand = { tab: "film", suche: "", filter: null, sortierung: lade("kl-sortierung", "liste"), ausblenden: lade("kl-ausblenden", false) };
const sortArtenFuer = (art) => ["liste", "neueste", "aelteste", art === "film" && "kuerzeste", "bewertung", "az"]
  .filter((x) => x && (art !== "essen" || !["neueste", "aelteste"].includes(x)));
const sortierungFuer = (art) => (sortArtenFuer(art).includes(zustand.sortierung) ? zustand.sortierung : "liste");
const SORT = {
  liste: () => 0,
  neueste: (a, b) => (b.jahr || 0) - (a.jahr || 0),
  aelteste: (a, b) => (a.jahr || 9999) - (b.jahr || 9999),
  kuerzeste: (a, b) => (a.minuten || 1e4) - (b.minuten || 1e4),
  bewertung: (a, b) => sterneVon(b) - sterneVon(a),
  az: (a, b) => a.titel.localeCompare(b.titel, sprache),
};

const alle = () => basis;
const finde = (id) => alle().find((x) => x.id === id);
const artVonTab = (tab) => (tab === "karte" ? "essen" : tab);
const filterFeld = (tab) => (artVonTab(tab) === "essen" ? "bezirk" : "genre");
const verb = (e) => (e.art === "essen" ? t("gegessen") : t("gesehen"));
const wo = (e) => (e.kueche && e.bezirk ? `${w(e.kueche)} in ${e.bezirk}` : w(e.kueche) || e.bezirk || "");

function sichtbar() {
  const q = zustand.suche.toLowerCase();
  const art = artVonTab(zustand.tab), feld = filterFeld(zustand.tab);
  return alle()
    .filter((e) => e.art === art)
    .filter((e) => !zustand.filter || e[feld] === zustand.filter)
    .filter((e) => !zustand.ausblenden || !erledigt.has(e.id))
    .filter((e) => !q || [e.titel, e.genre, w(e.genre), e.bezirk, e.kueche, w(e.kueche), e.notiz, e.adresse, e.empfehlung, e.info, e.regie, e.idee, e.besetzung]
      .concat([e.notiz, e.empfehlung, e.info].map((x) => uebersetzt[x])).join(" ").toLowerCase().includes(q)) // Suche nur in schon gemerkten Übersetzungen
    .sort(SORT[sortierungFuer(art)])
    .sort((a, b) => (sortierungFuer(art) === "bewertung" && (sterneVon(a) || sterneVon(b)) ? 0 : erledigt.has(a.id) - erledigt.has(b.id)));
}

const mapsLink = (e) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([e.titel, e.adresse, "Berlin"].filter(Boolean).join(", "));
const streamLink = (e) => "https://www.justwatch.com/de/Suche?q=" + encodeURIComponent(e.titel);
const dauer = (min) => (!min ? "" : min < 60 ? `${min} ${t("min")}` : `${Math.floor(min / 60)} ${t("std")} ${min % 60 ? `${min % 60} ${t("min")}` : ""}`.trim());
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

const sterneHtml = (e) => (sterneVon(e) ? ` <span class="stern-wert" aria-label="${t("sterne")(sterneVon(e))}">★ ${sterneVon(e)}</span>` : "");
function eintragHtml(e) {
  const fertig = erledigt.has(e.id) ? "erledigt" : "";
  if (e.art === "essen") {
    return `<li class="lokal ${fertig}">
      <button class="oeffnen" data-oeffnen="${esc(e.id)}">
        <span class="titel">${esc(e.titel)}${istNeu(e) ? ` <span class="neu-schild">${t("neu")}</span>` : ""}</span>
        <span class="unter">${esc(wo(e))}${sterneHtml(e)}</span>
        ${e.empfehlung ? `<span class="empf"><b>${t("empfehlung")}</b> ${esc(inSprache(e, "empfehlung"))}</span>` : ""}
      </button>${hakenHtml(e)}</li>`;
  }
  return `<li class="kachel ${fertig}">
    <button class="oeffnen" data-oeffnen="${esc(e.id)}">${istNeu(e) ? `<span class="neu-schild">${t("neu")}</span>` : ""}${posterHtml(e)}
      <span class="titel">${esc(e.titel)}</span>
      <span class="unter">${esc([w(e.genre), e.jahr].filter(Boolean).join(", "))}${sterneHtml(e)}</span>
    </button>${hakenHtml(e)}</li>`;
}

function render() {
  const art = artVonTab(zustand.tab), karte = zustand.tab === "karte";
  const vonArt = alle().filter((e) => e.art === art);
  const fertig = vonArt.filter((e) => erledigt.has(e.id)).length;
  $("#zaehler").innerHTML = t("zaehler")(fertig, vonArt.length, art);
  $("#balken").style.width = `${vonArt.length ? (fertig / vonArt.length) * 100 : 0}%`;
  zeigeHeute(art, karte);
  document.querySelectorAll(".reiter button").forEach((b) => {
    if (b.dataset.tab === zustand.tab) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });

  const feld = filterFeld(zustand.tab);
  const werte = [...new Set(vonArt.map((e) => e[feld]).filter(Boolean))].sort((a, b) => w(a).localeCompare(w(b)));
  $("#filter").innerHTML = werte.length > 1
    ? [`<button data-filter="" aria-pressed="${!zustand.filter}">${t("alle")}</button>`]
        .concat(werte.map((x) => `<button data-filter="${esc(x)}" aria-pressed="${x === zustand.filter}">${esc(w(x))}</button>`)).join("")
    : "";

  $("#werkzeuge").hidden = karte;
  $("#sortierung").innerHTML = sortArtenFuer(art).map((x) => `<option value="${x}"${x === sortierungFuer(art) ? " selected" : ""}>${t("sortArten")[x]}</option>`).join("");
  $("#ausblenden-knopf").setAttribute("aria-pressed", zustand.ausblenden);

  const treffer = sichtbar();
  const liste = $("#liste");
  liste.className = "liste" + (art === "essen" ? " essen" : "");
  liste.hidden = karte;
  liste.innerHTML = karte ? "" : treffer.map(eintragHtml).join("");
  $("#fuss").hidden = karte;
  $("#leer").hidden = treffer.length > 0;
  $("#leer").textContent = zustand.suche ? t("nichtsGefunden")(zustand.suche) : zustand.ausblenden && vonArt.length ? t("allesAbgehakt") : t("leer");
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
      <p class="heute-frage" id="heute-frage">${essen ? t("heuteEssen") : t("heuteFilm")}</p>
      <h2>${esc(e.titel)}</h2>
      <p class="heute-info">${esc(essen ? wo(e) : [w(e.genre), e.jahr].filter(Boolean).join(", "))}</p>
      ${e.minuten ? `<p class="heute-info">${dauer(e.minuten)}</p>` : ""}
      ${essen && e.empfehlung ? `<p class="heute-empf"><b>${t("bestell")}</b> ${esc(inSprache(e, "empfehlung"))}</p>` : ""}
    </div>
    <div class="heute-knoepfe">
      <button class="knopf gold" data-oeffnen="${esc(e.id)}">${t("ansehen")}</button>
      <button class="knopf leise" data-anderer="${art}">${t("wasAnderes")}</button>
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
  if (!window.L) { $("#karte").textContent = t("karteFehler"); return; }
  if (!karteObj) {
    karteObj = L.map("karte").setView([52.52, 13.405], 12);
    kachelnLayer().addTo(karteObj);
    punkte = L.layerGroup().addTo(karteObj);
  }
  karteObj.invalidateSize();
  punkte.clearLayers();
  const mitOrt = treffer.filter((e) => e.lat && e.lng);
  mitOrt.forEach((e) => pin(e, 10)
    .bindPopup(`<span class="titel">${esc(e.titel)}</span>${esc(wo(e))}${e.empfehlung ? `<br><b>${t("empfehlung")}</b> ${esc(inSprache(e, "empfehlung"))}` : ""}<br><button data-oeffnen="${esc(e.id)}">${t("ansehen")}</button>`)
    .addTo(punkte));
  if (mitOrt.length) karteObj.fitBounds(mitOrt.map((e) => [e.lat, e.lng]), { padding: [30, 30], maxZoom: 15 });
}

// Fehlende Poster einmalig über Wikipedia suchen und merken (nacheinander, um Wikipedia nicht zu überlasten).
let posterLaeuft = false;
async function ladePoster(treffer) {
  if (posterLaeuft) return;
  posterLaeuft = true;
  // bild: "" in data.js = absichtlich Text-Poster (z. B. wenn Wikipedia nur ein Logo hat)
  for (const e of treffer.filter((e) => e.art !== "essen" && !("bild" in e) && !(e.id in poster))) {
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
  return erledigt.has(e.id) ? `✓ ${verb(e)}` : t("markieren")(verb(e));
}
function faktenHtml(e) {
  const zeilen = [["regie", e.regie], ["idee", e.idee], ["laenge", dauer(e.minuten)], ["staffeln", e.staffeln], ["folgen", e.folgen], ["mit", e.besetzung]].filter(([, v]) => v);
  return zeilen.length ? `<dl class="fakten">${zeilen.map(([k, v]) => `<div${k === "mit" ? ' class="breit"' : ""}><dt>${t(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : "";
}
let offenId = null;
function oeffne(id, nurText = false) {
  const e = finde(id);
  if (!e) return;
  offenId = id;
  const scroll = $("#detail-dialog .detail-text").scrollTop;
  const essen = e.art === "essen", src = bildVon(e);
  const marken = [istNeu(e) && t("neu"), t("arten")[e.art], w(e.genre), e.jahr, w(e.kueche), e.bezirk].filter(Boolean).map((m) => `<span class="marke">${esc(m)}</span>`).join("");
  const kopf = `<div><div class="marken">${marken}</div><h2 id="detail-titel">${esc(e.titel)}</h2></div>`;
  $("#detail-inhalt").innerHTML = `
    ${essen && e.lat ? `<div id="detail-karte" class="detail-karte"></div>` : ""}
    ${essen
      ? `<div class="held ohne-bild">${kopf}</div>`
      : `<div class="held">${src ? `<img class="held-unschaerfe" src="${esc(src)}" alt="" referrerpolicy="no-referrer">` : ""}${posterHtml(e)}${kopf}</div>`}
    <div class="detail-koerper">
      ${e.empfehlung ? `<div class="empfehlung"><p class="empfehlung-titel">${t("meineEmpfehlung")}</p><p>${esc(inSprache(e, "empfehlung"))}</p></div>` : ""}
      ${e.notiz ? `<p class="notiz">${esc(inSprache(e, "notiz"))}</p>` : ""}
      ${faktenHtml(e)}
      ${inSprache(e, "info") ? `<p class="info">${esc(inSprache(e, "info"))}</p>` : ""}
      ${e.adresse ? `<p class="adresse">📍 ${esc(e.adresse)}, ${esc(e.bezirk || "Berlin")}</p>` : ""}
      <div class="aktionen">
        <button class="knopf" data-haken="${esc(e.id)}" aria-pressed="${erledigt.has(e.id)}">${hakenKnopfText(e)}</button>
        <a class="knopf gold" href="${esc(link(e))}" target="_blank" rel="noopener">${essen ? t("maps") : t("streamen")}</a>
        ${essen ? "" : `<a class="knopf" href="${esc(trailerLink(e))}" target="_blank" rel="noopener">▶ Trailer</a>`}
        ${inSprache(e, "wiki") ? `<a class="knopf leise" href="${esc(inSprache(e, "wiki"))}" target="_blank" rel="noopener">Wikipedia</a>` : ""}
        <button class="knopf leise" data-teilen>${t("teilen")}</button>
      </div>
      <div class="bewertung" id="bewertung"${erledigt.has(e.id) ? "" : " hidden"}>
        <p class="bewertung-titel" id="bewertung-titel">${t("deineBewertung")}</p>
        <div class="sterne" role="group" aria-labelledby="bewertung-titel">${[1, 2, 3, 4, 5].map((n) =>
          `<button data-stern="${n}" class="${n <= (bewertung[e.id] || 0) ? "an" : ""}" aria-pressed="${n === bewertung[e.id]}" aria-label="${t("sterne")(n)}">★</button>`).join("")}</div>
      </div>
      ${inSprache(e, "info") && inSprache(e, "wiki") ? `<p class="quelle">${t("quelle")}</p>` : ""}
    </div>`;
  document.title = `${e.titel} – Kräuter Liste`;
  const d = $("#detail-dialog");
  if (!d.open) d.showModal();
  d.querySelector(".detail-text").scrollTop = nurText ? scroll : 0;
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
  if (h.startsWith("haken=")) return zeigeImport(h.slice(6));
  const e = h && alle().find((x) => slug(x) === h);
  if (e) oeffne(e.id);
  else if ($("#detail-dialog").open) $("#detail-dialog").close();
}
window.addEventListener("hashchange", route);
$("#detail-dialog").addEventListener("close", () => {
  offenId = null;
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
  } else {
    const pool = offen.length > 1 ? offen.filter((e) => e.id !== zuletzt?.id) : offen;
    zuletzt = pool[Math.floor(Math.random() * pool.length)];
  }
  zeigeTicket();
  const d = $("#zufall-dialog");
  if (!d.open) d.showModal();
}
function zeigeTicket() {
  const e = zuletzt;
  $("#zufall-details").hidden = !e;
  $("#zufall-bild").innerHTML = !e || e.art === "essen" || !bildVon(e) ? "" : posterHtml(e);
  if (!e) {
    $("#zufall-art").textContent = t("allesErledigt");
    $("#zufall-titel").textContent = t("nichtsOffen");
    $("#zufall-info").textContent = t("andereKategorie");
    return;
  }
  $("#zufall-art").textContent = e.art === "essen" ? t("heuteIsst") : t("heuteSchaust");
  $("#zufall-titel").textContent = e.titel;
  $("#zufall-info").textContent = e.art === "essen"
    ? (e.empfehlung ? `${t("bestell")} ${inSprache(e, "empfehlung")}` : wo(e))
    : [w(e.genre), e.jahr].filter(Boolean).join(", ");
}

// Export: komplette data.js zum Hochladen auf GitHub
function exportiere() {
  const felder = ["art", "titel", "jahr", "genre", "bezirk", "kueche", "notiz", "adresse", "empfehlung", "info", "wiki", "wiki_en", "bild", "lat", "lng", "regie", "idee", "besetzung", "minuten", "staffeln", "folgen", "neu", "erledigt"];
  const zeilen = alle().map((e) => ({ ...e, erledigt: erledigt.has(e.id) || undefined })).map((e) => "  { " + felder.filter((f) => e[f] !== undefined && (e[f] !== "" || f === "bild")).map((f) => `${f}: ${JSON.stringify(e[f])}`).join(", ") + " },");
  const text = "// Die Kräuter Liste. Neue Einträge einfach nach demselben Muster ergänzen.\n// art: \"film\" | \"serie\" | \"essen\". bild, lat und lng sind optional (Poster werden sonst automatisch gesucht).\n// info/wiki: Beschreibung aus der deutschen Wikipedia (CC BY-SA 4.0). empfehlung: deine Empfehlung (Restaurants).\n// wiki_en: englischer Wikipedia-Artikel. Auf Englisch werden info, notiz und empfehlung automatisch übersetzt (Google Übersetzer).\n// neu: \"JJJJ-MM-TT\" = Tag, an dem der Eintrag dazukam (zeigt 14 Tage lang „Neu“).\n// regie/idee/besetzung/minuten/staffeln/folgen: Fakten für die Detailseite (Quelle: Wikipedia/Wikidata).\n// erledigt: true = schon gesehen/gegessen (gilt auf allen Geräten).\nwindow.KRAEUTER = [\n" + zeilen.join("\n") + "\n];\n";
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
$("#sortierung").addEventListener("change", (ev) => { zustand.sortierung = ev.target.value; speichere("kl-sortierung", zustand.sortierung); render(); });
$("#ausblenden-knopf").addEventListener("click", () => { zustand.ausblenden = !zustand.ausblenden; speichere("kl-ausblenden", zustand.ausblenden); render(); });

// Haken mitnehmen: Link mit allen Haken und Sternen, z. B. #haken=dune,the-office~5
function hakenLink() {
  const teile = alle().filter((e) => erledigt.has(e.id)).map((e) => slug(e) + (bewertung[e.id] ? "~" + bewertung[e.id] : ""));
  return teile.length ? location.origin + location.pathname + "#haken=" + teile.join(",") : "";
}
$("#mitnehmen-knopf").addEventListener("click", async (ev) => {
  const knopf = ev.currentTarget, url = hakenLink();
  if (!url) { knopf.textContent = t("nichtsAbgehakt"); return; }
  if (navigator.share) {
    try { await navigator.share({ title: "Kräuter Liste", url }); } catch {} // abgebrochen: nichts tun
  } else {
    try { await navigator.clipboard.writeText(url); knopf.textContent = t("mitnehmenKopiert"); }
    catch { knopf.textContent = t("nichtKopiert"); }
  }
});
let importDaten = null;
function zeigeImport(text) {
  const nachSlug = new Map(alle().map((e) => [slug(e), e]));
  importDaten = text.split(",").map((teil) => {
    const [s, n] = teil.split("~");
    return { e: nachSlug.get(s), sterne: Math.min(5, Math.max(0, Math.round(Number(n) || 0))) };
  }).filter((x) => x.e);
  ausApp = false; // Link-Teil nur ersetzen, nicht zurückspringen
  if ($("#detail-dialog").open) $("#detail-dialog").close();
  history.replaceState(null, "", location.pathname + location.search);
  if (!importDaten.length) return;
  $("#import-text").textContent = t("importText")(importDaten.length, importDaten.filter((x) => x.sterne).length);
  $("#import-dialog").showModal();
}
$("#import-ja").addEventListener("click", () => {
  for (const { e, sterne } of importDaten) {
    erledigt.setze(e.id, true);
    if (sterne) bewertung[e.id] = sterne;
  }
  speichere("kl-bewertung", bewertung);
  $("#import-dialog").close();
  render();
});
$("#import-nein").addEventListener("click", () => $("#import-dialog").close());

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
      $("#bewertung").hidden = !erledigt.has(e.id);
    }
    return;
  }

  const stern = ev.target.closest("[data-stern]");
  if (stern && offenId) {
    const n = Number(stern.dataset.stern);
    if (bewertung[offenId] === n) delete bewertung[offenId]; // gleicher Stern nochmal = Bewertung löschen
    else bewertung[offenId] = n;
    speichere("kl-bewertung", bewertung);
    document.querySelectorAll("#bewertung [data-stern]").forEach((b) => {
      b.classList.toggle("an", Number(b.dataset.stern) <= (bewertung[offenId] || 0));
      b.setAttribute("aria-pressed", Number(b.dataset.stern) === bewertung[offenId]);
    });
    return render();
  }

  const teilen = ev.target.closest("[data-teilen]");
  if (teilen) {
    const titel = $("#detail-titel").textContent;
    if (navigator.share) {
      try { await navigator.share({ title: titel, url: location.href }); } catch {} // abgebrochen: nichts tun
    } else {
      try { await navigator.clipboard.writeText(location.href); teilen.textContent = t("kopiert"); }
      catch { teilen.textContent = t("nichtKopiert"); }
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
const tourSchritte = [null, ".reiter", "#liste > li", "#liste .haken", "#zufall-knopf", ".suche"]; // Texte: TEXT.*.tour
let tourIndex = 0;
function tourZeige() {
  const sel = tourSchritte[tourIndex], [titel, text] = t("tour")[tourIndex];
  const ziel = sel && $(sel);
  $("#tour-schritt").textContent = t("schritt")(tourIndex + 1, tourSchritte.length);
  $("#tour-titel").textContent = titel;
  $("#tour-text").textContent = text;
  $("#tour-weiter").textContent = tourIndex === tourSchritte.length - 1 ? t("losgehts") : t("weiter");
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

$("#sprache-knopf").addEventListener("click", () => {
  sprache = sprache === "de" ? "en" : "de";
  speichere("kl-sprache", sprache);
  wendeSpracheAn();
  render();
  if (offenId) oeffne(offenId);
  if ($("#zufall-dialog").open) zeigeTicket();
  if ($("#tour-dialog").open) tourZeige();
  if (karteObj) karteObj.closePopup(); // offenes Popup hätte noch die alte Sprache
});

wendeSpracheAn();
render();
route(); // geteilter Link: direkt den Eintrag öffnen
if (!lade("kl-tour", false) && !$("#detail-dialog").open && !$("#import-dialog").open) starteTour();
