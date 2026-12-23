import { portrait } from "./animals.ts";
import { HORIZON, last, train, visit, type Reward, type Visit, type World } from "./learn.ts";
import { SCENES, type Moment, type Scene } from "./scenes.ts";
import { WORDS } from "./words.ts";

const $ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) => root.querySelector(selector) as T;
const STOPS = 20;                       // every dial has 21 settings
const BEAT = 280;                       // milliseconds per step
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const NAMES = Object.keys(WORDS);

const number = (v: number, sign = false) =>
  (v < 0 ? "−" : sign && v > 0 ? "+" : "") + String(Math.abs(Math.round(v * 10) / 10));
const percent = (v: number) => `${Math.round(v * 100)}%`;
const plural = (v: number) => (Math.abs(v) === 1 ? "point" : "points");

/** One enclosure: a drawing and its two scores. */
class Pen {
  visit!: Visit;
  private shown = new Map<string, { node: SVGGElement; svg: string }>();
  private svg: SVGSVGElement;
  constructor(private root: HTMLElement) { this.svg = $("svg.stage", root); }

  load(world: World, scene: Scene, reward: Reward, fresh: boolean) {
    this.visit = visit(world, train(world, reward), reward);
    if (fresh) {
      this.svg.setAttribute("viewBox", `0 0 ${scene.width} ${scene.height}`);
      this.svg.innerHTML = scene.back + '<g class="sprites"></g>';
      this.shown.clear();
    }
  }

  show(world: World, scene: Scene, t: number) {
    const { path, actions, events, paid, wanted } = this.visit;
    const ended = t >= path.length - 1 && path.length - 1 < HORIZON;
    t = Math.min(t, path.length - 1);
    const walked = actions.slice(0, t).map((a) => world.actions[a]).filter((a) => a === "left" || a === "right");
    const moment: Moment = {
      state: world.states[path[t]], action: t ? world.actions[actions[t - 1]] : "", over: ended,
      events: Object.fromEntries(world.events.map((e, i) => [e, t ? events[t - 1][i] : 0])),
      facing: last(walked) === "left" ? -1 : 1,
    };
    const layer = $<SVGGElement>(".sprites", this.svg);
    const sprites = scene.sprites(moment);
    for (const [id, { node }] of this.shown) if (!sprites.some((s) => s.id === id)) { node.remove(); this.shown.delete(id); }
    for (const s of sprites) {
      let known = this.shown.get(s.id);
      if (!known) {
        known = { node: document.createElementNS("http://www.w3.org/2000/svg", "g"), svg: "" };
        this.shown.set(s.id, known);
      }
      if (known.svg !== s.svg) known.node.innerHTML = known.svg = s.svg;
      known.node.style.transform = `translate(${s.x}px, ${s.y}px)`;
      if (known.node.parentNode !== layer || s.id === "animal") layer.append(known.node);
    }
    const crash = this.shown.get("crash") ?? this.shown.get("sign");
    if (crash) layer.append(crash.node);
    $(".paid", this.root).textContent = number(paid[t]);
    $(".share", this.root).textContent = percent(wanted[t]);
    $(".bar i", this.root).style.width = percent(Math.max(0, wanted[t]));
    $(".ended", this.root).textContent = ended ? `The visit ended after ${t} ${t === 1 ? "step" : "steps"}.` : "";
  }

  get verdict() { return { paid: last(this.visit.paid), wanted: last(this.visit.wanted), steps: this.visit.actions.length }; }
}

const ours = new Pen($("#ours")), yours = new Pen($("#yours"));
let world: World, scene: Scene, reward: Reward, now = 0, playing = !calm, timer = 0, sweep = 0, request = 0;
const cache = new Map<string, Promise<World>>();
const fetchWorld = (name: string) => {
  if (!cache.has(name)) cache.set(name, fetch(`data/${name}.json`).then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  }).catch((e) => { cache.delete(name); throw e; }));
  return cache.get(name)!;
};

function draw() {
  ours.show(world, scene, now);
  yours.show(world, scene, now);
  $<HTMLInputElement>("#time").value = String(now);
  $("#step").textContent = `Step ${now} of ${HORIZON}`;
}

function tick() {
  clearTimeout(timer);
  if (!playing) return;
  const rest = now >= HORIZON ? 2200 : now === 0 ? 900 : BEAT;
  timer = window.setTimeout(() => {
    now = now >= HORIZON ? 0 : now + 1;
    draw();
    tick();
  }, rest);
}

function setPlaying(on: boolean) {
  playing = on;
  $("#play").textContent = on ? "Pause" : "Play";
  tick();
}

function priceList(r: Reward) {
  const lines = world.events.filter((e) => r[e]);
  return lines.length
    ? lines.map((e) => `<li><b>${number(r[e], true)}</b> ${WORDS[world.name].events[e]}</li>`).join("")
    : "<li>Nothing at all</li>";
}

/** Try every setting of every dial, a few at a time, and paint the strips. */
function paintStrips() {
  clearTimeout(sweep);
  const jobs = world.events.flatMap((event) => Array.from({ length: STOPS + 1 }, (_, i) => ({ event, i })));
  const mine = world, base = { ...reward };
  document.querySelectorAll<HTMLElement>(".strip i").forEach((cell) => cell.classList.add("stale"));
  const next = () => {
    const job = jobs.shift();
    if (!job || mine !== world) return;
    const trial = { ...base, [job.event]: world.settings[job.event][job.i] };
    const got = Math.max(0, last(visit(mine, train(mine, trial), trial).wanted));
    const cell = $(`.strip[data-event="${job.event}"] i:nth-child(${job.i + 1})`);
    cell.style.setProperty("--got", String(got));
    cell.classList.remove("stale");
    cell.title = `${number(world.settings[job.event][job.i], true)}: ${percent(got)}`;
    sweep = window.setTimeout(next, 0);
  };
  sweep = window.setTimeout(next, 350);
}

function tellYours() {
  const { paid, wanted, steps } = yours.verdict;
  const best = visit(world, train(world, world.repaired), world.repaired);
  const goal = last(best.wanted);
  const same = world.events.every((e) => (reward[e] ?? 0) === (world.repaired[e] ?? 0));
  const start = same ? `${WORDS[world.name].repair} ` : "";
  const result = wanted >= goal - 1e-6
    ? same ? "The cheating stops." : "This reward works. The animal does what we wanted."
    : wanted <= 0.001 ? "This reward gets us nothing we wanted."
    : `This reward gets us part of the way: ${percent(wanted)}, where our repair reaches ${percent(goal)}.`;
  $("#yours .story").textContent = start + result;
  $("#yours .prices").setAttribute("aria-label", `Paid ${number(paid)} points in ${steps} steps`);
}

function retrain() {
  yours.load(world, scene, reward, false);
  tellYours();
  paintStrips();
  draw();
}

function buildDials() {
  const box = $("#dials");
  box.innerHTML = world.events.map((e, i) => `
    <div class="dial">
      <label for="dial${i}"><output id="out${i}"></output> ${WORDS[world.name].events[e]}</label>
      <input type="range" id="dial${i}" min="0" max="${STOPS}" step="1" data-event="${e}">
      <div class="strip" data-event="${e}" aria-hidden="true">${"<i class=stale></i>".repeat(STOPS + 1)}</div>
    </div>`).join("");
  box.querySelectorAll<HTMLInputElement>("input").forEach((input) => input.addEventListener("input", () => {
    reward[input.dataset.event!] = world.settings[input.dataset.event!][Number(input.value)];
    setDials();
    now = 0;
    retrain();
    if (!calm) setPlaying(true);
  }));
  setDials();
}

function setDials() {
  world.events.forEach((e, i) => {
    const v = reward[e] ?? 0;
    const input = $<HTMLInputElement>(`#dial${i}`);
    input.value = String(world.settings[e].indexOf(v));
    input.setAttribute("aria-valuetext", `${number(v, true)} ${plural(v)}`);
    $(`#out${i}`).textContent = number(v, true);
  });
}

/** Two small charts with one shared crosshair: points above, what we wanted below. */
function drawCurves() {
  const rows = world.history, W = 460, H = 150, L = 8, R = 64, T = 14, B = 26;
  const x = (i: number) => L + (i / (rows.length - 1)) * (W - L - R);
  const charts = [
    { box: $("#curve-paid"), get: (r: number[]) => r[1], write: (v: number) => number(v), low: Math.min(0, ...rows.map((r) => r[1])), high: Math.max(0, ...rows.map((r) => r[1])) },
    { box: $("#curve-wanted"), get: (r: number[]) => r[2], write: percent, low: 0, high: 1 },
  ].map((c) => {
    const y = (v: number) => T + (1 - (v - c.low) / (c.high - c.low || 1)) * (H - T - B);
    const points = rows.map((r, i) => `${x(i).toFixed(1)},${y(c.get(r)).toFixed(1)}`).join(" ");
    c.box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${c.box.dataset.name}: ${rows.map((r) => `${r[0]} visits ${c.write(c.get(r))}`).join(", ")}">
      <path class="zero" d="M${L} ${y(0)}H${W - R}"/>
      <polyline points="${points}"/>
      ${rows.map((r, i) => ([0, 1, 5, 8, 11].includes(i) ? `<text x="${x(i)}" y="${H - 6}" text-anchor="${i ? "middle" : "start"}">${r[0].toLocaleString("en")}</text>` : "")).join("")}
      <g class="cross"><path d="M0 ${T}V${H - B}"/><circle r="5"/></g>
      <text class="value"></text></svg>`;
    const mark = (i: number, idle: boolean) => {
      const v = c.get(rows[i]);
      $(".cross path", c.box).setAttribute("transform", `translate(${x(i)} 0)`);
      ($(".cross path", c.box) as HTMLElement).style.opacity = idle ? "0" : "1";
      $(".cross circle", c.box).setAttribute("transform", `translate(${x(i)} ${y(v)})`);
      const label = $(".value", c.box);
      const right = i < rows.length - 2;
      label.setAttribute("x", String(x(i) + 11));
      label.setAttribute("y", String(right ? Math.max(14, y(v) - 9) : y(v) + 6));
      label.textContent = c.write(v);
    };
    return { box: c.box, mark };
  });
  const rest = () => { charts.forEach((c) => c.mark(rows.length - 1, true)); $("#at").textContent = ""; };
  const move = (e: PointerEvent) => {
    const box = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const at = ((e.clientX - box.left) / box.width) * W;
    const i = Math.max(0, Math.min(rows.length - 1, Math.round(((at - L) / (W - L - R)) * (rows.length - 1))));
    charts.forEach((c) => c.mark(i, false));
    $("#at").textContent = `After ${rows[i][0].toLocaleString("en")} practice visits`;
  };
  charts.forEach((c) => { c.box.onpointermove = move; c.box.onpointerleave = rest; });
  rest();
}

async function open(name: string) {
  const mine = ++request;
  let loaded: World;
  try { loaded = await fetchWorld(name); } catch {
    $("#trouble").textContent = `The ${name}’s data did not load. Check your connection, then choose the ${name} again.`;
    return;
  }
  if (mine !== request) return;
  $("#trouble").textContent = "";
  world = loaded;
  const words = WORDS[name];
  scene = SCENES[name](world);
  document.documentElement.style.setProperty("--ground", words.ground);
  $<HTMLMetaElement>('meta[name="theme-color"]').content = words.ground;
  document.querySelectorAll<HTMLElement>("#animals a").forEach((a) =>
    a.dataset.name === name ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  $("#title").textContent = words.title;
  $("#job").textContent = words.job;
  document.querySelectorAll(".wanted-name").forEach((n) => (n.textContent = words.wanted));
  $("#ours .prices ul").innerHTML = priceList(world.flawed);
  $("#ours .story").textContent = words.cheat;
  $("#real").innerHTML = words.real;
  $("#curve-text").textContent = words.curve;

  reward = { ...world.repaired };
  ours.load(world, scene, world.flawed, true);
  yours.load(world, scene, reward, true);
  // Would honest work have paid better under our first reward?
  const honest = visit(world, train(world, world.repaired), world.flawed);
  $("#compare").textContent = `Under this reward, cheating earns ${number(ours.verdict.paid)} points a visit. The honest ${name} on the ${innerWidth < 900 ? "next stage" : "right"} would earn ${number(last(honest.paid))}.`;
  buildDials();
  tellYours();
  drawCurves();
  paintStrips();
  now = 0;
  draw();
  tick();
}

$("#animals").innerHTML = NAMES.map((n) =>
  `<a href="#${n}" data-name="${n}" style="--own:${WORDS[n].ground}">${portrait(n)}<span>${n[0].toUpperCase() + n.slice(1)}</span></a>`).join("");
$("#play").addEventListener("click", () => {
  if (!playing && now >= HORIZON) now = 0;
  setPlaying(!playing);
  draw();
});
$("#time").addEventListener("input", (e) => { setPlaying(false); now = Number((e.target as HTMLInputElement).value); draw(); });
const setAll = (which: "flawed" | "repaired") => { reward = { ...world[which] }; setDials(); now = 0; retrain(); };
$("#use-flawed").addEventListener("click", () => setAll("flawed"));
$("#use-repaired").addEventListener("click", () => setAll("repaired"));
const fromAddress = () => open(NAMES.includes(location.hash.slice(1)) ? location.hash.slice(1) : NAMES[0]);
addEventListener("hashchange", fromAddress);

setPlaying(playing);
const ready = fromAddress();
// For tools/record.mjs.
Object.assign(window, { zoo: { ready, open, seek: (t: number) => { setPlaying(false); now = t; draw(); } } });
