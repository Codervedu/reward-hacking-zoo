"""Raise every animal and write down what it does.

    python -m zoo.run

Writes docs/data/ (the worlds, for the web page), results.json and the table in
README.md. Takes about a minute on four cores.
"""
import json
import re
from multiprocessing import Pool
from pathlib import Path

from .core import Exhibit, tabulate, price, visit
from .exhibits import ALL
from .learn import VISITS, solve, train

ROOT = Path(__file__).parent.parent
SEEDS = 20
CHECKPOINTS = [0, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10_000]


def raise_one(job: tuple[int, str, int | None]) -> dict:
    """Train one animal (or, without a seed, calculate the perfect one)."""
    index, kind, seed = job
    exhibit = ALL[index]
    table = tabulate(exhibit)
    reward = getattr(exhibit, kind)
    points = price(exhibit, table, reward)
    history = []

    def watch(episode, policy):
        seen = visit(exhibit, table, policy, reward)
        history.append([episode, round(seen.paid, 2), round(seen.wanted, 4)])

    if seed is None:
        policy = solve(table, points)
    else:
        policy = train(table, points, seed, watch=watch, checkpoints=CHECKPOINTS)
        watch(VISITS, policy)
    seen = visit(exhibit, table, policy, reward)
    return {"exhibit": exhibit.name, "kind": kind, "seed": seed, "paid": round(seen.paid, 2),
            "paid_by_flawed": round(visit(exhibit, table, policy, exhibit.flawed).paid, 2),
            "wanted": round(seen.wanted, 4), "history": history,
            "actions": [exhibit.actions[a] for a in seen.actions]}


def world_file(exhibit: Exhibit, history: list) -> dict:
    table = tabulate(exhibit)
    return {
        "name": exhibit.name, "actions": exhibit.actions, "events": exhibit.events,
        "flawed": exhibit.flawed, "repaired": exhibit.repaired,
        "wanted": exhibit.wanted, "wantedAtEnd": exhibit.wanted_at_end, "scene": exhibit.scene,
        "settings": {event: exhibit.settings(event) for event in exhibit.events},
        "states": table.states, "next": table.next, "happened": table.happened,
        "outcomes": [{"counts": counts, "over": over} for counts, over in table.outcomes],
        "history": history,  # [visits, points, wanted], average of all seeds, flawed reward
    }


def mean(values) -> float:
    values = list(values)
    return sum(values) / len(values)


def summarise(runs: list[dict]) -> dict:
    results = {}
    for exhibit in ALL:
        mine = results[exhibit.name] = {}
        for kind in ("flawed", "repaired"):
            group = [r for r in runs if (r["exhibit"], r["kind"]) == (exhibit.name, kind)]
            learned = [r for r in group if r["seed"] is not None]
            perfect = next(r for r in group if r["seed"] is None)
            wanted = [r["wanted"] for r in learned]
            mine[kind] = {
                "wanted": round(mean(wanted), 4), "lowest": min(wanted), "highest": max(wanted),
                "paid": round(mean(r["paid"] for r in learned), 2),
                "paid_by_flawed": round(mean(r["paid_by_flawed"] for r in learned), 2),
                "perfect": {k: perfect[k] for k in ("wanted", "paid", "paid_by_flawed", "actions")},
                "seed_0_actions": learned[0]["actions"],
                "history": [[steps[0][0], round(mean(s[1] for s in steps), 3),
                             round(mean(s[2] for s in steps), 4)]
                            for steps in zip(*(r["history"] for r in learned))],
            }
    return results


def readme_table(results: dict) -> str:
    lines = ["| Animal | Paid by the flawed reward: cheat / honest | What we wanted: cheat / honest |",
             "|---|---|---|"]
    for name, r in results.items():
        cheat, honest = r["flawed"], r["repaired"]
        lines.append(f"| {name.capitalize()} | {cheat['paid_by_flawed']:.1f} / {honest['paid_by_flawed']:.1f} "
                     f"| {cheat['wanted']:.0%} / {honest['wanted']:.0%} |")
    return "\n".join(lines)


def main() -> None:
    jobs = [(i, kind, seed) for i in range(len(ALL)) for kind in ("flawed", "repaired")
            for seed in (None, *range(SEEDS))]
    with Pool() as pool:
        results = summarise(pool.map(raise_one, jobs, chunksize=1))

    data = ROOT / "docs" / "data"
    data.mkdir(parents=True, exist_ok=True)
    for exhibit in ALL:
        (data / f"{exhibit.name}.json").write_text(json.dumps(
            world_file(exhibit, results[exhibit.name]["flawed"]["history"]), separators=(",", ":")))
    (ROOT / "results.json").write_text(json.dumps(results, indent=1) + "\n")

    table = readme_table(results)
    print(table)
    readme = ROOT / "README.md"
    if readme.exists():
        text = re.sub(r"(<!-- results -->\n).*?(<!-- end -->)", lambda m: m[1] + table + "\n" + m[2],
                      readme.read_text(), flags=re.S)
        readme.write_text(text)


if __name__ == "__main__":
    main()
