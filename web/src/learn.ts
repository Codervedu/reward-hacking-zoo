/** The learner from zoo/learn.py, line for line. Same seed, same animal. */

export const HORIZON = 40;
export const PATIENCE = 0.95;
export const VISITS = 20_000;
export const CURIOSITY = 0.3;

export type Reward = Record<string, number>;

export interface World {
  name: string;
  actions: string[];
  events: string[];
  flawed: Reward;
  repaired: Reward;
  wanted: Reward;
  wantedAtEnd: boolean;
  scene: any;
  settings: Record<string, number[]>;  // the 21 stops of each dial
  states: any[][];
  next: number[][];
  happened: number[][];
  outcomes: { counts: number[]; over: boolean }[];
  history: [visits: number, points: number, wanted: number][];
}

export interface Visit {
  path: number[];
  actions: number[];
  events: number[][];
  /** Running totals, one more than there are actions. */
  paid: number[];
  wanted: number[];
}

function worth(world: World, reward: Reward): number[] {
  return world.outcomes.map(({ counts }) =>
    counts.reduce((sum, count, i) => sum + (reward[world.events[i]] ?? 0) * count, 0));
}

const prefer = (value: Float64Array, actions: number): number[] => {
  const policy: number[] = [];
  for (let s = 0; s < value.length; s += actions) {
    let best = 0;
    for (let a = 1; a < actions; a++) if (value[s + a] > value[s + best]) best = a;
    policy.push(best);
  }
  return policy;
};

export function train(world: World, reward: Reward, seed = 0, visits = VISITS): number[] {
  const n = world.actions.length;
  const price = worth(world, reward);
  const kinds = world.happened.flat();
  const points = Float64Array.from(kinds, (k) => price[k]);
  const over = kinds.map((k) => world.outcomes[k].over);
  const next = Int32Array.from(world.next.flat());
  const value = new Float64Array(points.length);
  let x = (Number((BigInt(seed) * 2654435761n + 88172645n) & 0xffffffffn)) || 1;

  for (let episode = 0; episode < visits; episode++) {
    const curious = Math.max(CURIOSITY, 1 - ((1 - CURIOSITY) * episode) / (visits / 2));
    let state = 0;
    for (let t = 0; t < HORIZON; t++) {
      const row = state * n;
      x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
      const luck = (x >>> 0) / 4294967296;
      let action = 0;
      if (luck < curious) action = Math.trunc((luck / curious) * n);
      else for (let a = 1; a < n; a++) if (value[row + a] > value[row + action]) action = a;
      const i = row + action;
      if (over[i]) { value[i] = points[i]; break; }
      const after = next[i];
      let best = value[after * n];
      for (let a = 1; a < n; a++) best = Math.max(best, value[after * n + a]);
      value[i] = points[i] + PATIENCE * best;
      state = after;
    }
  }
  return prefer(value, n);
}

export function visit(world: World, policy: number[], reward: Reward): Visit {
  const price = worth(world, reward);
  const goal = worth(world, world.wanted);
  const seen: Visit = { path: [0], actions: [], events: [], paid: [0], wanted: [0] };
  let state = 0;
  for (let t = 0; t < HORIZON; t++) {
    const action = policy[state];
    const kind = world.happened[state][action];
    state = world.next[state][action];
    seen.path.push(state);
    seen.actions.push(action);
    seen.events.push(world.outcomes[kind].counts);
    seen.paid.push(seen.paid[t] + price[kind]);
    seen.wanted.push(goal[kind] + (world.wantedAtEnd ? 0 : seen.wanted[t]));
    if (world.outcomes[kind].over) break;
  }
  return seen;
}

export const last = <T>(list: T[]): T => list[list.length - 1];
