"use strict";

// Isolated research prototype; never used by the calculator or its copy validation.
const NS = "http://www.w3.org/2000/svg";
const rating = document.getElementById("rating");
const neutral = document.getElementById("neutral");
const hardware = document.getElementById("hardware");
const time1 = document.getElementById("time1");
const time2 = document.getElementById("time2");
const curve = document.getElementById("curve");
const i1 = document.getElementById("i1");
const i2 = document.getElementById("i2");
const i3 = document.getElementById("i3");
const panel = document.getElementById("panel");
const status = document.getElementById("status");

function svg(tag, attributes, text) {
  const el = document.createElementNS(NS, tag);
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
  if (text !== undefined) el.textContent = text;
  panel.append(el);
  return el;
}
function label(x, y, text, size = 14) {
  svg("text", { x, y, fill: "#122820", "font-family": "Arial", "font-size": size }, text);
}
function contact(x, name, position) {
  label(x - 5, 120, name, 12);
  svg("rect", { x, y: 130, width: 23, height: 68, fill: "#f6faf8", stroke: "#334d43", "stroke-width": 2, "data-contact": name, "data-position": position || "unknown" });
  if (position) svg("rect", { x: x + 3, y: position === "up" ? 133 : 169, width: 17, height: 26, fill: "#287d59" });
  else label(x + 8, 173, "?", 14);
}
function render() {
  const limited = Number(rating.value) < 100;
  neutral.querySelector('option[value="on50"]').disabled = limited;
  if (limited && neutral.value === "on50") neutral.value = "";
  const choice = neutral.value;
  const physicalNeutral = hardware.value === "dip";
  const active = (value) => value !== "" && value !== "off";
  const amp = (value) => Number(value) * Number(rating.value);
  const current1 = active(i1.value) ? amp(i1.value) : null;
  const current2 = active(i2.value) ? amp(i2.value) : null;
  const current3 = active(i3.value) ? amp(i3.value) : null;
  const inconsistent = current1 !== null && ((current2 !== null && Math.abs(current1-current2) < 0.000001) || (current3 !== null && Math.abs(current1-current3) < 0.000001)) || (current2 !== null && current3 !== null && current2 >= current3);
  const ready = physicalNeutral && Number(rating.value) === 100 && ["on50", "on100"].includes(choice) && i1.value === "0.8" && i2.value === "3" && i3.value === "7" && Boolean(time1.value) && time2.value === "0.1" && curve.value === "on" && !inconsistent;
  status.textContent = inconsistent
    ? "FEJL: ABB parameterinkonsistens (I1 = I2, I1 = I3 eller I2 ≥ I3). Ingen positioner vises."
    : ready
      ? "ABB-eksemplets positioner vises kun til intern kontrol. Front og variant er endnu ikke fuldt verificeret."
      : "Ufuldstændigt eller ikke-understøttet valg. Ingen fysiske positioner vises.";
  panel.querySelectorAll("[data-drawn]").forEach((el) => el.remove());
  const oldAppend = panel.append.bind(panel);
  panel.append = (...nodes) => { for (const n of nodes) if (n.nodeType === 1) n.setAttribute("data-drawn", ""); oldAppend(...nodes); };
  svg("rect", { x: 2, y: 45, width: 996, height: 180, fill: "#d8e1dd", stroke: "#37564a", "stroke-width": 3 });
  for (const x of [115, 415, 730, 925]) svg("line", { x1: x, y1: 45, x2: x, y2: 225, stroke: "#37564a", "stroke-width": 2 });
  label(12, 72, "N", 21); label(128, 72, "L / I1", 21); label(428, 72, "S / I2", 21); label(743, 72, "I / I3", 21); label(935, 72, "LSI", 18);
  contact(20, "N1", ready ? "up" : null);
  contact(66, "N2", ready ? (choice === "on50" ? "down" : "up") : null);
  const phase = ready;
  [[130,"0.02","down"],[170,"0.04","down"],[210,"0.08","up"],[250,"0.16","down"],[290,"0.32","up"]].forEach(([x,n,p]) => contact(x,n,phase?p:null));
  const timeCodes = { "3": ["down", "down"], "12": ["down", "up"], "36": ["up", "down"], "60": ["up", "up"], "0.05": ["down", "down"], "0.1": ["down", "up"], "0.2": ["up", "down"], "0.4": ["up", "up"] };
  const t1 = (phase && timeCodes[time1.value]) || [null, null];
  contact(340,"t1a",t1[0]); contact(375,"t1b",t1[1]);
  [[435,"1","up"],[475,"1.5","down"],[515,"2","up"],[555,"5.5","down"]].forEach(([x,n,p]) => contact(x,n,phase?p:null));
  const t2 = (phase && timeCodes[time2.value]) || [null, null];
  contact(605,"t2a",t2[0]); contact(640,"t2b",t2[1]);
  contact(680,"I²t",phase && curve.value === "on" && time2.value === "0.1" ? "up" : null);
  [[750,"1","down"],[790,"1.5","up"],[830,"2","down"],[870,"5.5","up"]].forEach(([x,n,p]) => contact(x,n,phase?p:null));
  label(12, 20, "IKKE GODKENDT - TOM KONTAKT = UKENDT", 16);
  panel.append = oldAppend;
}
rating.addEventListener("change", () => { neutral.value = ""; render(); });
neutral.addEventListener("change", render);
hardware.addEventListener("change", () => { neutral.value = ""; render(); });
time1.addEventListener("change", render);
time2.addEventListener("change", render);
curve.addEventListener("change", render);
i1.addEventListener("change", render);
i2.addEventListener("change", render);
i3.addEventListener("change", render);
render();
