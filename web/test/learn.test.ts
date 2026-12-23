import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { last, train, visit, type World } from "../src/learn.ts";

const read = (path: string) => JSON.parse(readFileSync(new URL(`../../${path}`, import.meta.url), "utf8"));
const results = read("results.json");

for (const name of Object.keys(results)) {
  const world: World = read(`docs/data/${name}.json`);
  for (const kind of ["flawed", "repaired"] as const) {
    test(`${name}, ${kind}: the page raises the same animal as Python`, () => {
      const seen = visit(world, train(world, world[kind]), world[kind]);
      assert.deepEqual(seen.actions.map((a) => world.actions[a]), results[name][kind].seed_0_actions);
      const { lowest, highest } = results[name][kind];
      assert.ok(last(seen.wanted) > lowest - 1e-3 && last(seen.wanted) < highest + 1e-3);
    });
  }
}

test("an animal paid nothing at all learns nothing", () => {
  const world: World = read("docs/data/dog.json");
  assert.equal(last(visit(world, train(world, {}), {}).wanted), 0);
});
