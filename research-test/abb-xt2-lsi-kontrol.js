"use strict";

// Isolated research prototype; never used by the calculator or its copy validation.
const NS = "http://www.w3.org/2000/svg";
const rating = document.getElementById("rating");
const neutral = document.getElementById("neutral");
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
  status.textContent = choice
    ? `Valgt neutral: ${neutral.selectedOptions[0].textContent}. Fysisk vejledning er stadig ufuldstændig.`
    : "Vælg den faktisk ønskede neutralindstilling. Ingen fabriksstandard er forudvalgt.";
  panel.querySelectorAll("[data-drawn]").forEach((el) => el.remove());
  const oldAppend = panel.append.bind(panel);
  panel.append = (...nodes) => { for (const n of nodes) if (n.nodeType === 1) n.setAttribute("data-drawn", ""); oldAppend(...nodes); };
  svg("rect", { x: 2, y: 45, width: 996, height: 180, fill: "#d8e1dd", stroke: "#37564a", "stroke-width": 3 });
  for (const x of [115, 415, 730, 925]) svg("line", { x1: x, y1: 45, x2: x, y2: 225, stroke: "#37564a", "stroke-width": 2 });
  label(12, 72, "N", 21); label(128, 72, "L / I1", 21); label(428, 72, "S / I2", 21); label(743, 72, "I / I3", 21); label(935, 72, "LSI", 18);
  contact(20, "N1", choice ? (choice === "off" ? "down" : "up") : null);
  contact(66, "N2", !limited && choice === "on50" ? "down" : !limited && choice === "on100" ? "up" : null);
  const phase = Number(rating.value) === 100;
  [[130,"0.02","down"],[170,"0.04","down"],[210,"0.08","up"],[250,"0.16","down"],[290,"0.32","up"]].forEach(([x,n,p]) => contact(x,n,phase?p:null));
  contact(340,"t1a",null); contact(375,"t1b",null);
  [[435,"1","up"],[475,"1.5","down"],[515,"2","up"],[555,"5.5","down"]].forEach(([x,n,p]) => contact(x,n,phase?p:null));
  contact(605,"t2a",null); contact(640,"t2b",null); contact(680,"I²t",null);
  [[750,"1","down"],[790,"1.5","up"],[830,"2","down"],[870,"5.5","up"]].forEach(([x,n,p]) => contact(x,n,phase?p:null));
  label(12, 20, "IKKE GODKENDT - TOM KONTAKT = UKENDT", 16);
  panel.append = oldAppend;
}
rating.addEventListener("change", () => { neutral.value = ""; render(); });
neutral.addEventListener("change", render);
render();
