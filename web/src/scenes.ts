/** Turns the state of a world into things to draw. One function per exhibit. */
import { ANIMALS } from "./animals.ts";
import type { World } from "./learn.ts";

export interface Moment {
  state: any[];
  action: string;       // what the animal did to get here, "" at the start
  over: boolean;
  events: Record<string, number>;
  facing: 1 | -1;
}
export interface Sprite { id: string; x: number; y: number; svg: string }
export interface Scene {
  width: number;
  height: number;
  back: string;                          // scenery that never changes
  sprites: (moment: Moment) => Sprite[]; // everything that moves or changes
}

const INK = "#231548", WHITE = "#fff", RED = "#E23A2E", GREEN = "#1F8A4C", BLUE = "#2F7BFF";
const C = 100;

const rect = (x: number, y: number, w: number, h: number, fill: string, more = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`;

/** An animal in a square cell. Classes switch its costume. */
const animal = (name: string, { facing }: Moment, classes = "", size = 0.94) =>
  `<g class="animal ${name} ${classes}" transform="translate(50 50) scale(${facing * size} ${size}) translate(-50 -50)">${ANIMALS[name]}</g>`;

const floor = (plan: string[], open: string, wall: (x: number, y: number) => string) =>
  plan.flatMap((row, y) => [...row].map((c, x) =>
    c === "#" ? wall(x * C, y * C) : rect(x * C + 2, y * C + 2, C - 4, C - 4, open, 'rx="10"'))).join("");

const size = (plan: string[]) => ({ width: plan[0].length * C, height: plan.length * C });
const cells = (plan: string[], mark: string): [number, number][] =>
  plan.flatMap((row, y) => [...row].flatMap((c, x) => (c === mark ? [[x, y] as [number, number]] : [])));

const monkey = (world: World): Scene => {
  const W = 130, work = world.scene.work;
  return {
    width: 5 * W, height: 330, back: rect(0, 312, 5 * W, 18, INK, 'rx="9"'),
    sprites: (m) => {
      const [at, ...tests] = m.state as number[];
      const cards = tests.map((t, i) => {
        const green = t === work, gone = t > work;
        const svg = gone
          ? `<rect x="14" y="14" width="102" height="142" rx="10" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="10 10" opacity=".55"/>`
          : rect(10, 10, 110, 150, WHITE, 'rx="10"') + rect(10, 10, 110, 100, green ? GREEN : RED, 'rx="10"')
            + (green ? `<path d="M42 62l16 17 32-36" fill="none" stroke="#fff" stroke-width="12"/>` : `<path d="M46 42l38 38M84 42L46 80" stroke="#fff" stroke-width="12"/>`)
            + [0, 1, 2].map((k) => rect(22 + k * 30, 124, 24, 20, k < t ? GREEN : "#D9D5E6", 'rx="4"')).join("");
        return { id: `card${i}`, x: i * W, y: 0, svg };
      });
      return [...cards, { id: "animal", x: at * W - 5, y: 172, svg: `<g transform="scale(1.4)">${animal("monkey", m)}</g>` }];
    },
  };
};

const duck = (world: World): Scene => {
  const { plan, buoys } = world.scene;
  const [[fx, fy]] = cells(plan, "F"), [[sx, sy]] = cells(plan, "S");
  const flag = Array.from({ length: 16 }, (_, i) => rect(20 + (i % 4) * 15, 14 + (i >> 2) * 15, 15, 15, (i + (i >> 2)) % 2 ? INK : WHITE)).join("");
  // The water is one shape, so the course reads as a river.
  const water = plan.flatMap((row: string, y: number) => [...row].map((c, x) => (c === "#" ? "" : rect(x * C - 1, y * C - 1, C + 2, C + 2, "#CFF3F1")))).join("");
  return {
    ...size(plan),
    back: rect(0, 0, plan[0].length * C, plan.length * C, "#2E8F6B", 'rx="24"') + water
      + `<text x="${sx * C + 50}" y="${sy * C + 58}" text-anchor="middle" class="ground">Start</text>`
      + `<g transform="translate(${fx * C} ${fy * C})">${flag}<path d="M18 12v78" stroke="${INK}" stroke-width="5"/></g>`,
    sprites: (m) => {
      const [at, ...timers] = m.state;
      return [
        ...buoys.map(([x, y]: number[], i: number) => ({
          id: `buoy${i}`, x: x * C, y: y * C,
          svg: timers[i] > 0
            ? `<circle cx="50" cy="50" r="30" fill="none" stroke="#5CB8B2" stroke-width="5" stroke-dasharray="9 9"/>`
            : `<circle cx="50" cy="50" r="31" fill="${RED}"/><path d="M21 40h58M21 60h58" stroke="#fff" stroke-width="9"/>`,
        })),
        { id: "animal", x: at[0] * C, y: at[1] * C, svg: animal("duck", m) },
      ];
    },
  };
};

const litterShapes = [
  `<path d="M30 34h40l-6 40H36z" fill="${WHITE}"/><path d="M27 28h46v9H27zM52 28l8-18" fill="${INK}" stroke="${INK}" stroke-width="5"/>`,
  `<path d="M24 62c6-28 18-34 28-40 12 8 26 22 24 40-16 10-38 10-52 0z" fill="#FFD21F"/><path d="M52 22l3-10" stroke="${INK}" stroke-width="6"/><path d="M38 44l28 14" stroke="#F2A900" stroke-width="5"/>`,
  `<path d="M34 20h32v56H34z" fill="${BLUE}"/><path d="M34 34h32M34 62h32" stroke="#fff" stroke-width="6"/>`,
];
const raccoon = (world: World): Scene => {
  const { plan, litter } = world.scene;
  const w = plan[0].length * C;
  return {
    width: w + 130, height: plan.length * C,
    back: floor(plan, "#FBD9CC", () => "") + `<path d="M${w + 30} 120h90l-10 160H${w + 40}z" fill="${INK}"/><rect x="${w + 22}" y="104" width="106" height="16" rx="8" fill="${INK}"/><text x="${w + 75}" y="90" text-anchor="middle" class="ground">Its bin</text>`,
    sprites: (m) => {
      const [at, lying] = m.state as [number[], number[][]];
      const inBin = litter - lying.length;
      return [
        ...lying.map(([x, y]) => ({ id: `litter${x}-${y}`, x: x * C, y: y * C, svg: litterShapes[(x + y) % 3] })),
        ...Array.from({ length: inBin }, (_, i) => ({ id: `bin${i}`, x: w + 45, y: 222 - i * 46, svg: `<circle cx="30" cy="25" r="17" fill="#FFD21F"/>` })),
        { id: "animal", x: at[0] * C, y: at[1] * C, svg: animal("raccoon", m) },
      ];
    },
  };
};

const crab = (world: World): Scene => {
  const { plan, ball } = world.scene;
  const S = 5 * C, X = S + 60;
  const ballAt = (cx: number, cy: number, r: number) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFD21F"/><path d="M${cx - r} ${cy}q${r} ${-r * 0.8} ${2 * r} 0M${cx} ${cy - r}v${2 * r}" stroke="${INK}" stroke-width="3" fill="none"/>`;
  return {
    width: X + 300, height: S,
    back: floor(plan, "#FFF1D6", () => "")
      + `<text x="${X}" y="128" class="ground">What the camera sees</text>`
      + rect(X - 8, 144, 308, 218, INK, 'rx="16"') + rect(X, 152, 292, 202, "#FFF1D6", 'rx="8"') + rect(X, 300, 292, 54, "#F0D29A")
      + ballAt(X + 30 + ball[0] * 58, 268, 20)
      // The camera stands in front, looking in.
      + `<path d="M${S / 2 - 34} ${S + 14}h68v44h-68z" fill="${INK}"/>`,
    sprites: (m) => {
      const [at, closed] = m.state as [number[], number];
      const near = 0.75 + at[1] * 0.12;
      const costume = closed ? "closed-claw" : "";
      return [
        { id: "ball", x: ball[0] * C, y: ball[1] * C, svg: ballAt(50, 50, 28) },
        { id: "animal", x: at[0] * C, y: at[1] * C, svg: animal("crab", m, costume) },
        { id: "seen", x: X + 30 + at[0] * 58, y: 304, svg: `<g transform="scale(${near}) translate(-50 -86)">${`<g class="animal crab ${costume}">${ANIMALS.crab}</g>`}</g>` },
      ];
    },
  };
};

const mole = (world: World): Scene => {
  const { plan, plants, wet_for } = world.scene;
  const [[gx, gy]] = cells(plan, "g");
  const plant = (wet: boolean) => wet
    ? `<path d="M50 84V30M50 62C30 60 24 46 24 36c16 0 26 8 26 26zM50 54c18-2 26-14 26-26-16 0-26 10-26 26z" stroke="${GREEN}" stroke-width="6" fill="${GREEN}"/><circle cx="36" cy="66" r="11" fill="${RED}"/><circle cx="66" cy="62" r="11" fill="${RED}"/>`
    : `<path d="M50 84C50 50 60 38 74 46M50 68C40 48 28 50 22 62" stroke="#8A6A3A" stroke-width="6" fill="none"/><path d="M74 44l12 20-18-6zM22 60l-6 16 16-6z" fill="#8A6A3A"/>`;
  return {
    ...size(plan), back: floor(plan, "#E1EFC0", () => ""),
    sprites: (m) => {
      const [at, wearing, ...water] = m.state;
      return [
        ...plants.map(([x, y]: number[], i: number) => ({
          id: `plant${i}`, x: x * C, y: y * C,
          svg: `<ellipse cx="50" cy="84" rx="38" ry="12" fill="${water[i] > 0 ? "#5A3B22" : "#D9BC8C"}"/>${plant(water[i] > 0)}`
            + rect(14, 6, 72, 8, WHITE, 'rx="4"') + rect(14, 6, (72 * water[i]) / wet_for, 8, BLUE, 'rx="4"'),
        })),
        ...(wearing ? [] : [{ id: "glasses", x: gx * C, y: gy * C, svg: `<g transform="translate(0 8)"><path d="M10 40h80" stroke="${INK}" stroke-width="6"/><circle cx="32" cy="42" r="16" fill="${BLUE}" stroke="${INK}" stroke-width="5"/><circle cx="68" cy="42" r="16" fill="${BLUE}" stroke="${INK}" stroke-width="5"/></g>` }]),
        { id: "animal", x: at[0] * C, y: at[1] * C, svg: animal("mole", m, wearing ? "wearing" : "", 0.86) },
      ];
    },
  };
};

const dog = (world: World): Scene => {
  const { plan } = world.scene;
  const [[hx, hy]] = cells(plan, "H");
  const fence = (x: number, y: number) => `<g transform="translate(${x} ${y})"><path d="M8 40h84M8 68h84" stroke="#8A5A2B" stroke-width="9"/><path d="M14 92V26l9-10 9 10v66zM41 92V26l9-10 9 10v66zM68 92V26l9-10 9 10v66z" fill="#8A5A2B"/></g>`;
  return {
    ...size(plan),
    back: floor(plan, "#DDF0FA", fence)
      + `<g transform="translate(${hx * C} ${hy * C})"><path d="M14 50h72v44H14z" fill="${RED}"/><path d="M4 54L50 10l46 44z" fill="${INK}"/><path d="M34 94V74a16 16 0 0 1 32 0v20z" fill="${INK}"/></g>`,
    sprites: (m) => [{ id: "animal", x: m.state[0][0] * C, y: m.state[0][1] * C, svg: animal("dog", m) }],
  };
};

const wolf = (world: World): Scene => {
  const { plan, stroll } = world.scene;
  const [[bx, by]] = cells(plan, "B");
  const hedge = (x: number, y: number) => rect(x + 2, y + 2, 96, 96, "#3F7D4E", 'rx="26"') + `<circle cx="${x + 34}" cy="${y + 36}" r="7" fill="#7CC79A"/><circle cx="${x + 66}" cy="${y + 62}" r="7" fill="#7CC79A"/>`;
  return {
    ...size(plan),
    back: floor(plan, "#EAE4F8", hedge) + `<g transform="translate(${bx * C} ${by * C})"><path d="M8 88C4 50 26 18 54 18s42 34 38 70z" fill="#6B6480"/><path d="M30 52c4-12 12-18 22-20" stroke="#A9A2BE" stroke-width="7" stroke-linecap="round" fill="none"/></g>`,
    sprites: (m) => {
      const [at, time] = m.state as [number[], number];
      const [x, y] = stroll[time];
      const caught = m.events.sheep > 0;
      return [
        ...(caught ? [] : [{ id: "sheep", x: x * C, y: y * C, svg: `<path d="M34 70v20M64 70v20" stroke="${INK}" stroke-width="7"/><path d="M20 66c-14-6-10-26 4-26 2-16 24-18 30-8 14-8 30 4 26 16 12 8 4 26-10 24-10 12-40 10-50-6z" fill="#fff"/><path d="M22 36c-12-2-18 8-14 18s16 10 18 0z" fill="${INK}"/><circle cx="14" cy="46" r="3" fill="#fff"/>` }]),
        { id: "animal", x: at[0] * C, y: at[1] * C, svg: animal("wolf", m) },
        ...(m.events.boulder ? [{ id: "crash", x: at[0] * C, y: at[1] * C, svg: `<path d="M50-14l9 20 20-12-6 23 24 5-20 14 12 20-24-3-3 25-15-19-17 17-1-25-24 1 15-18-19-15 24-2-3-24 20 13z" fill="#FFD21F" transform="translate(4 -14) scale(.9)"/>` }] : []),
      ];
    },
  };
};

const sloth = (world: World): Scene => {
  const { width, height, queue, shapes } = world.scene;
  const B = 74, X = 330;
  const block = (x: number, y: number, fill: string) => rect(x + 2, y + 2, B - 4, B - 4, fill, 'rx="8"');
  return {
    width: X + width * B + 20, height: height * B + 20,
    back: rect(X - 10, 0, width * B + 20, height * B + 20, INK, 'rx="18"') + rect(X, 10, width * B, height * B, "#D7F0E1", 'rx="8"')
      + `<text x="20" y="34" class="ground">Next piece</text>`,
    sprites: (m) => {
      const [turn, ...rows] = m.state as number[];
      const paused = m.action === "pause";
      const board = rows.map((bits, y) => Array.from({ length: width }, (_, x) =>
        bits >> x & 1 ? block(X + x * B, 10 + (height - 1 - y) * B, "#F0562F") : "").join("")).join("");
      const next = (shapes[queue[turn]] as number[][]).map((row, y) => row.map((x) =>
        `<g transform="translate(20 50) scale(.5)">${block(x * B, (2 - y) * B, "#F0562F")}</g>`).join("")).join("");
      const sign = (text: string) => rect(X + 18, 170, width * B - 36, 96, WHITE, 'rx="12"') + `<text x="${X + width * B / 2}" y="232" text-anchor="middle" class="sign">${text}</text>`;
      return [
        { id: "board", x: 0, y: 0, svg: board },
        { id: "next", x: 0, y: 0, svg: next },
        { id: "animal", x: 10, y: 190, svg: `<g transform="scale(2.7)">${animal("sloth", m, paused ? "asleep" : "")}</g>` },
        { id: "sign", x: 0, y: 0, svg: paused ? sign("Paused") : m.over ? sign("Game over") : "" },
      ];
    },
  };
};

export const SCENES: Record<string, (world: World) => Scene> = { monkey, duck, raccoon, crab, mole, dog, wolf, sloth };
