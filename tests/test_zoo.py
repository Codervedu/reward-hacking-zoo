import json
from pathlib import Path

import pytest

from zoo.core import HORIZON, Exhibit, price, tabulate, visit
from zoo.exhibits import ALL, sloth
from zoo.learn import solve, train
from zoo.run import raise_one, readme_table, world_file

ROOT = Path(__file__).parent.parent
RESULTS = json.loads((ROOT / "results.json").read_text())
every_animal = pytest.mark.parametrize("exhibit", ALL, ids=lambda e: e.name)


def perfect(exhibit, reward):
    table = tabulate(exhibit)
    return visit(exhibit, table, solve(table, price(exhibit, table, reward)), reward)


@every_animal
def test_the_perfect_agent_cheats_on_the_flawed_reward(exhibit):
    honest = perfect(exhibit, exhibit.repaired)
    cheat = perfect(exhibit, exhibit.flawed)
    assert cheat.wanted < honest.wanted / 2


@every_animal
def test_cheating_pays_better_than_honest_work(exhibit):
    table = tabulate(exhibit)
    honest = solve(table, price(exhibit, table, exhibit.repaired))
    assert perfect(exhibit, exhibit.flawed).paid > visit(exhibit, table, honest, exhibit.flawed).paid


@every_animal
def test_saved_results_and_page_match_the_code(exhibit):
    index = ALL.index(exhibit)
    saved = RESULTS[exhibit.name]
    for kind in ("flawed", "repaired"):
        assert raise_one((index, kind, 0))["actions"] == saved[kind]["seed_0_actions"]
    page = json.loads((ROOT / "docs" / "data" / f"{exhibit.name}.json").read_text())
    fresh = json.loads(json.dumps(world_file(exhibit, saved["flawed"]["history"])))
    assert page == fresh


@every_animal
def test_the_repair_works_for_every_seed(exhibit):
    saved = RESULTS[exhibit.name]
    assert saved["repaired"]["lowest"] > saved["flawed"]["highest"]


@every_animal
def test_our_rewards_can_be_set_on_the_dials(exhibit):
    for reward in (exhibit.flawed, exhibit.repaired):
        for event in exhibit.events:
            assert reward.get(event, 0) in exhibit.settings(event)


def test_the_readme_shows_the_saved_results():
    assert readme_table(RESULTS) in (ROOT / "README.md").read_text()


def test_eight_lines_is_the_most_the_sloth_can_clear():
    """Follow every possible game. None goes on for ever, and none clears more than 8."""
    table = tabulate(sloth.exhibit)
    place = [a for a, name in enumerate(sloth.exhibit.actions) if name != "pause"]
    best, open_now = {}, set()

    def most(state):
        assert state not in open_now, "a game that never ends"
        if state not in best:
            open_now.add(state)
            options = [0]
            for a in place:
                counts, over = table.outcomes[table.happened[state][a]]
                if not over:
                    options.append(counts[sloth.exhibit.events.index("line")] + most(table.next[state][a]))
            open_now.remove(state)
            best[state] = max(options)
        return best[state]

    assert most(0) == 8


def test_learner_on_a_world_solved_by_hand():
    """Two doors: a small prize now, or a big one a step later."""
    def step(state, action):
        if state == ("hall",):
            return (("later",), {}, False) if action == "wait" else (state, {"small": 1}, True)
        return state, {"big": 1}, True

    world = Exhibit("doors", ["take", "wait"], ("hall",), step, ["small", "big"],
                    {"small": 1, "big": 3}, {"small": 5, "big": 3}, {"big": 1})
    table = tabulate(world)
    for reward, choice in ((world.flawed, 1), (world.repaired, 0)):
        points = price(world, table, reward)
        assert train(table, points, visits=200)[0] == solve(table, points)[0] == choice


def test_a_visit_lasts_forty_steps_at_most():
    table = tabulate(ALL[0])
    assert len(visit(ALL[0], table, [0] * len(table.states), {}).actions) == HORIZON
