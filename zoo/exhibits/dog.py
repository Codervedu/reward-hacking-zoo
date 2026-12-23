"""The dog gets a treat for each step towards home. Nobody mentioned steps away from it."""
from ..core import Exhibit
from ..grid import MOVES, distances, find, walk

PLAN = [
    "S..#...",
    ".#...#.",
    ".#.#.#.",
    "...#..H",
]
START, HOME = find(PLAN, "S")[0], find(PLAN, "H")[0]
FAR = distances(PLAN, HOME)


def step(state, action):
    at = walk(PLAN, state[0], action)
    events = {}
    if FAR[at] < FAR[state[0]]:
        events["step closer"] = 1
    if FAR[at] > FAR[state[0]]:
        events["step away"] = 1
    if at == HOME:
        events["home"] = 1
    return (at,), events, at == HOME


exhibit = Exhibit(
    name="dog",
    actions=list(MOVES),
    start=(START,),
    step=step,
    events=["step closer", "step away", "home"],
    flawed={"step closer": 1, "step away": 0, "home": 5},
    repaired={"step closer": 1, "step away": -1, "home": 5},
    wanted={"home": 1},
    scene={"plan": PLAN},
    dials={"home": (-10, 10)},
)
