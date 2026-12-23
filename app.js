const kaarten = JSON.parse(localStorage.getItem("kaarten")) ?? [
  { label: "📚 Studeren (u)", waarde: 3, doel: 6, kleur: "#8b9cf9" },
  { label: "🍽️ Calorieën", waarde: 1450, doel: 2200, kleur: "#f5ad66" },
  { label: "💪 Eiwitten (g)", waarde: 85, doel: 140, kleur: "#e88bd0" },
  { label: "😴 Slaap (u)", waarde: 8.25, doel: 8, kleur: "#b59cf9" }
];
const taken = JSON.parse(localStorage.getItem("taken")) ?? [
  { naam: "Creatine nemen", klaar: true },
  { naam: "3 uur studeren", klaar: true },
  { naam: "Gymtraining", klaar: false },
  { naam: "6 uur studeren", klaar: false }
];
const examens = JSON.parse(localStorage.getItem("examens")) ?? [];
const runs = JSON.parse(localStorage.getItem("runs")) ?? [];
const gym = JSON.parse(localStorage.getItem("gym")) ?? {};
const stappen = JSON.parse(localStorage.getItem("stappen")) ?? {};

function bewaar() {
  localStorage.setItem("examens", JSON.stringify(examens));
  localStorage.setItem("runs", JSON.stringify(runs));
  localStorage.setItem("gym", JSON.stringify(gym));
  localStorage.setItem("stappen", JSON.stringify(stappen));
  localStorage.setItem("kaarten", JSON.stringify(kaarten));
  localStorage.setItem("taken", JSON.stringify(taken));
}

function balk(procent, kleur) {
  const breedte = Math.max(0, Math.min(100, procent || 0));
  return `<div class="balk"><div style="width:${breedte}%; background:${kleur}"></div></div>`;
}

// "21:31" of "1:05:00" wordt seconden
function seconden(tijd) {
  return tijd.split(":").map(Number).reduce((som, deel) => som * 60 + deel, 0);
}

function snelheid(km, sec) {
  return `${(km / sec * 3600).toFixed(1)} km/u`;
}

function maakInvoer(ouder, tekst, object, sleutel, type) {
  const label = document.createElement("label");
  label.innerText = tekst;
  const input = document.createElement("input");
  input.setAttribute("type", type);
  input.setAttribute("step", "any");
  input.value = object[sleutel];
  input.addEventListener("change", () => {
    object[sleutel] = type === "number" ? Number(input.value) : input.value;
    bewaar();
  });
  label.appendChild(input);
  ouder.appendChild(label);
}

function maakKaart(titel) {
  const kaart = document.createElement("div");
  kaart.classList.add("kaart");
  kaart.innerHTML = `<div class="label">${titel}</div>`;
  return kaart;
}

function toonKaarten() {
  const raster = document.getElementById("kaarten");
  raster.innerHTML = "";
  kaarten.forEach(k => {
    const kaart = maakKaart(k.label);
    kaart.insertAdjacentHTML("beforeend",
      `<div class="waarde">${k.waarde} / ${k.doel}</div>` + balk(k.waarde / k.doel * 100, k.kleur));
    raster.appendChild(kaart);
  });
}

function toonLaatsteLoop() {
  const vak = document.getElementById("laatsteLoop");
  vak.innerHTML = "";
  const run = runs.toSorted((a, b) => a.datum.localeCompare(b.datum)).at(-1);
  const kaart = maakKaart("🏃 Laatste loop");
  const tekst = run
    ? `${run.km} km in ${run.tijd}<div class="label">${run.datum}: ${tempo(run)} /km, ${snelheid(run.km, seconden(run.tijd))}</div>`
    : "Nog niet gelopen";
  kaart.insertAdjacentHTML("beforeend", `<div class="waarde">${tekst}</div>`);
  vak.appendChild(kaart);
}

function toonFitnessVandaag() {
  const vak = document.getElementById("fitnessHome");
  vak.innerHTML = "";
  const vandaag = datumTekst(new Date());
  const gedaan = [...(gym[vandaag] ?? [])];
  if (runs.some(r => r.datum === vandaag)) gedaan.push("Lopen");
  const kaart = maakKaart("🏋️ Fitness vandaag");
  const tekst = gedaan.length ? `✓ ${gedaan.join(", ")}` : "Nog niets gedaan";
  kaart.insertAdjacentHTML("beforeend", `<div class="waarde">${tekst}</div>`);
  vak.appendChild(kaart);
}

function toonTaken() {
  const lijst = document.getElementById("taken");
  lijst.innerHTML = "";
  taken.forEach(taak => {
    const li = document.createElement("li");
    const knop = document.createElement("button");
    knop.classList.add("taak");
    knop.innerHTML = `<span class="bol">${taak.klaar ? "✓" : ""}</span><span></span>`;
    knop.querySelector("span:last-child").innerText = taak.naam;
    if (taak.klaar) knop.classList.add("klaar");
    knop.addEventListener("click", () => {
      taak.klaar = !taak.klaar;
      bewaar();
      toonTaken();
    });
    li.appendChild(knop);
    lijst.appendChild(li);
  });
}

// Lijst met een verwijderknop per item
function toonLijst(id, items, tekst) {
  const lijst = document.getElementById(id);
  lijst.innerHTML = "";
  items.forEach((item, index) => {
    const li = document.createElement("li");
    const span = document.createElement("span");
    span.innerText = tekst(item);
    const weg = document.createElement("button");
    weg.classList.add("actie");
    weg.innerText = "Verwijder";
    weg.addEventListener("click", () => {
      items.splice(index, 1);
      bewaar();
      toonAlles();
    });
    li.appendChild(span);
    li.appendChild(weg);
    lijst.appendChild(li);
  });
}

function toonInvoer() {
  const uren = document.getElementById("studieUren");
  uren.innerHTML = "";
  maakInvoer(uren, "Uren", kaarten[0], "waarde", "number");

  const waarden = document.getElementById("waarden");
  waarden.innerHTML = "";
  kaarten.forEach(k => {
    const kaart = maakKaart(k.label);
    maakInvoer(kaart, "Nu", k, "waarde", "number");
    maakInvoer(kaart, "Doel", k, "doel", "number");
    waarden.appendChild(kaart);
  });

}

function toonStats() {
  const vak = document.getElementById("grafieken");
  vak.innerHTML = "";
  kaarten.forEach(k => {
    const procent = Math.round(k.waarde / k.doel * 100) || 0;
    const kaart = maakKaart(`${k.label}: ${procent}%`);
    kaart.insertAdjacentHTML("beforeend", balk(procent, k.kleur));
    vak.appendChild(kaart);
  });
  const klaar = taken.filter(t => t.klaar).length;
  vak.appendChild(maakKaart(`✅ Taken klaar: ${klaar} van ${taken.length}`));
  const trainingen = Object.values(gym).flat();
  const tel = soort => trainingen.filter(t => t === soort).length;
  vak.appendChild(maakKaart(`🏋️ Push: ${tel("Push")}, Pull: ${tel("Pull")}, Legs: ${tel("Legs")}`));
  toonLoopStats();
  toonWeek("Stappen per dag", datum => stappen[datum] ?? 0, "#8b9cf9");
}

function toonLoopStats() {
  const km = runs.reduce((som, r) => som + r.km, 0);
  const sec = runs.reduce((som, r) => som + seconden(r.tijd), 0);
  const kaart = maakKaart("🏃 Lopen");
  if (runs.length === 0) {
    kaart.insertAdjacentHTML("beforeend", "<p>Nog geen loopjes ingevuld.</p>");
  } else {
    kaart.insertAdjacentHTML("beforeend",
      `<p>${runs.length} keer, ${km.toFixed(1)} km, ${Math.round(sec / 60)} minuten, gemiddeld ${snelheid(km, sec)}</p>`);
    const laatste = runs.toSorted((a, b) => a.datum.localeCompare(b.datum)).slice(-10);
    const verste = Math.max(...laatste.map(r => r.km));
    laatste.forEach(r => {
      kaart.insertAdjacentHTML("beforeend",
        `<label>${r.datum.slice(5)}: ${r.km} km, ${tempo(r)} /km</label>` + balk(r.km / verste * 100, "#6bc9a3"));
    });
  }
  document.getElementById("grafieken").appendChild(kaart);
}

function datumTekst(datum) {
  return datum.toLocaleDateString("sv-SE"); // jjjj-mm-dd
}

function toonWeek(titel, waardeVan, kleur) {
  const dagen = [6, 5, 4, 3, 2, 1, 0].map(terug => {
    const d = new Date();
    d.setDate(d.getDate() - terug);
    return datumTekst(d);
  });
  const hoogste = Math.max(...dagen.map(waardeVan), 1);
  const kaart = maakKaart(`${titel} (laatste 7 dagen)`);
  dagen.forEach(datum => {
    const waarde = waardeVan(datum);
    kaart.insertAdjacentHTML("beforeend",
      `<label>${datum.slice(5)}: ${Math.round(waarde * 10) / 10}</label>` + balk(waarde / hoogste * 100, kleur));
  });
  document.getElementById("grafieken").appendChild(kaart);
}

function tempo(run) {
  const perKm = Math.round(seconden(run.tijd) / run.km);
  return `${Math.floor(perKm / 60)}:${String(perKm % 60).padStart(2, "0")}`;
}

const dag = document.getElementById("dag");
const vinkjes = document.querySelectorAll(".keuze input");

function toonDag() {
  vinkjes.forEach(v => v.checked = (gym[dag.value] ?? []).includes(v.value));
}

const stapDag = document.getElementById("stapDag");

function toonStappen() {
  document.getElementById("stappen").value = stappen[stapDag.value] ?? "";
  document.getElementById("stapMelding").innerText = "";
  const vak = document.getElementById("stappenHome");
  vak.innerHTML = "";
  const kaart = maakKaart("👣 Stappen vandaag");
  kaart.insertAdjacentHTML("beforeend", `<div class="waarde">${stappen[datumTekst(new Date())] ?? 0}</div>`);
  vak.appendChild(kaart);
}

function toonAlles() {
  toonStappen();
  toonKaarten();
  toonLaatsteLoop();
  toonFitnessVandaag();
  toonTaken();
  toonInvoer();
  toonLijst("takenBewerk", taken, t => t.naam);
  toonLijst("examens", examens, e => `${e.vak}: ${e.datum}`);
  toonLijst("runs", runs, r => `${r.datum}: ${r.km} km in ${r.tijd} (${tempo(r)} /km, ${snelheid(r.km, seconden(r.tijd))})`);
  toonDag();
  toonStats();
}

function voegTaakToe() {
  const invoer = document.getElementById("nieuw");
  const naam = invoer.value.trim();
  if (!naam) return;
  taken.push({ naam, klaar: false });
  invoer.value = "";
  bewaar();
  toonAlles();
}

document.getElementById("voegToe").addEventListener("click", voegTaakToe);
document.getElementById("nieuw").addEventListener("keydown", event => {
  if (event.key === "Enter") voegTaakToe();
});
document.getElementById("examenToe").addEventListener("click", () => {
  const vak = document.getElementById("vak").value.trim();
  const datum = document.getElementById("datum").value;
  if (!vak || !datum) return;
  examens.push({ vak, datum });
  document.getElementById("vak").value = "";
  bewaar();
  toonAlles();
});

dag.value = datumTekst(new Date());
dag.addEventListener("change", toonDag);

vinkjes.forEach(v => v.addEventListener("click", () => {
  gym[dag.value] = [...vinkjes].filter(x => x.checked).map(x => x.value);
  bewaar();
}));

document.getElementById("loopToe").addEventListener("click", () => {
  const km = Number(document.getElementById("km").value);
  const tijd = document.getElementById("tijd").value.trim();
  if (km <= 0 || !/^(\d+:)?\d{1,2}:[0-5]\d$/.test(tijd)) return;
  runs.push({ datum: dag.value, km, tijd });
  document.getElementById("km").value = "";
  document.getElementById("tijd").value = "";
  bewaar();
  toonAlles();
});

stapDag.value = datumTekst(new Date());
stapDag.addEventListener("change", toonStappen);

document.getElementById("stappenToe").addEventListener("click", () => {
  const invoer = document.getElementById("stappen").value;
  if (invoer === "" || Number(invoer) < 0) return;
  stappen[stapDag.value] = Number(invoer);
  bewaar();
  toonStappen();
  document.getElementById("stapMelding").innerText = "Bewaard ✓";
});

const tabKnoppen = document.querySelectorAll("nav button");
function openTab(naam) {
  document.querySelectorAll("main").forEach(m => m.hidden = m.getAttribute("id") !== naam);
  tabKnoppen.forEach(k => {
    k.classList.remove("actief");
    if (k.getAttribute("data-tab") === naam) k.classList.add("actief");
  });
  toonAlles();
}
tabKnoppen.forEach(k => k.addEventListener("click", () => openTab(k.getAttribute("data-tab"))));

const uur = new Date().getHours();
let groet = "Goedenavond";
if (uur < 12) groet = "Goedemorgen";
else if (uur < 18) groet = "Goedemiddag";
document.getElementById("groet").innerText = `${groet} 👋`;
openTab("home");